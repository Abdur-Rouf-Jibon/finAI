import { useCallback, useEffect } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { firestore } from '@/services/firebase';
import { useGoalsStore } from '@/state/goals.store';
import type { GoalDocument } from '@/state/goals.store';
import { goalSchema } from '@/utils/validation';
import { normalizeTimestamp, withFirestoreRetry } from '@/utils/firestore';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';

export const useGoals = () => {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { goals, loading, error, setGoals, setLoading, setError, upsertGoal } = useGoalsStore();

  useEffect(() => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const goalsRef = collection(firestore, 'users', user.uid, 'goals');
    const q = query(goalsRef, orderBy('deadline', 'asc'));

    const unsubscribe = onSnapshot(
      q,
        (snapshot) => {
          const parsed: GoalDocument[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const parsedDoc = goalSchema.safeParse({
              id: docSnap.id,
              ...data,
              createdAt: normalizeTimestamp(data.createdAt),
              updatedAt: normalizeTimestamp(data.updatedAt),
            });
          if (parsedDoc.success) {
            parsed.push(parsedDoc.data);
          }
        });
        setGoals(parsed);
        setLoading(false);
      },
      (firestoreError) => {
        setError(firestoreError.message);
        setLoading(false);
        pushToast({
          type: 'error',
          title: 'Goals sync failed',
          description: firestoreError.message,
        });
      },
    );

    return () => unsubscribe();
  }, [pushToast, setError, setGoals, setLoading, user]);

  const createGoal = useCallback(
    async (payload: Omit<GoalDocument, 'id' | 'createdAt' | 'updatedAt' | 'uid'>) => {
      if (!user) return;
      const goalsRef = collection(firestore, 'users', user.uid, 'goals');
      await withFirestoreRetry(async () => {
        const docRef = await addDoc(goalsRef, {
          ...payload,
          uid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        upsertGoal({
          ...payload,
          uid: user.uid,
          id: docRef.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }).catch((error) =>
        pushToast({
          type: 'error',
          title: 'Create goal failed',
          description: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    },
    [pushToast, upsertGoal, user],
  );

  const updateGoal = useCallback(
    async (goalId: string, updates: Partial<GoalDocument>) => {
      if (!user) return;
      const goalRef = doc(firestore, 'users', user.uid, 'goals', goalId);
      await withFirestoreRetry(async () => {
        await updateDoc(goalRef, {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      }).catch((error) =>
        pushToast({
          type: 'error',
          title: 'Update goal failed',
          description: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    },
    [pushToast, user],
  );

  return {
    goals,
    loading,
    error,
    createGoal,
    updateGoal,
  };
};
