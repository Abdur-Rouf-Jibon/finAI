import { useCallback, useEffect } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { firestore } from '@/services/firebase';
import { useBudgetsStore } from '@/state/budgets.store';
import type { BudgetDocument } from '@/state/budgets.store';
import { budgetSchema } from '@/utils/validation';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';
import { normalizeTimestamp, withFirestoreRetry } from '@/utils/firestore';

export const useBudgets = () => {
    const { user } = useAuth();
    const { budgets, loading, error, setBudgets, setLoading, setError, upsertBudget, removeBudget } =
      useBudgetsStore();
    const { pushToast } = useToast();

  useEffect(() => {
    if (!user) {
      setBudgets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const budgetsRef = collection(firestore, 'users', user.uid, 'budgets');
    const q = query(budgetsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
        (snapshot) => {
          const parsed: BudgetDocument[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const parsedDoc = budgetSchema.safeParse({
              id: docSnap.id,
              ...data,
              createdAt: normalizeTimestamp(data.createdAt),
              updatedAt: normalizeTimestamp(data.updatedAt),
            });
          if (parsedDoc.success) {
            parsed.push(parsedDoc.data);
          }
        });
        setBudgets(parsed);
        setLoading(false);
      },
      (firestoreError) => {
        setError(firestoreError.message);
        pushToast({
          type: 'error',
          title: 'Budgets sync failed',
          description: firestoreError.message,
        });
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [setBudgets, setError, setLoading, user]);

  const createBudget = useCallback(
    async (payload: Omit<BudgetDocument, 'id' | 'createdAt' | 'updatedAt' | 'uid'>) => {
      if (!user) return;

      const budgetsRef = collection(firestore, 'users', user.uid, 'budgets');
      await withFirestoreRetry(async () => {
        const docRef = await addDoc(budgetsRef, {
          ...payload,
          uid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        upsertBudget({
          ...payload,
          uid: user.uid,
          id: docRef.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }).catch((error) =>
        pushToast({
          type: 'error',
          title: 'Create budget failed',
          description: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    },
    [upsertBudget, user],
  );

  const updateBudget = useCallback(
    async (budgetId: string, updates: Partial<BudgetDocument>) => {
      if (!user) return;
      const budgetRef = doc(firestore, 'users', user.uid, 'budgets', budgetId);
      await withFirestoreRetry(async () => {
        await updateDoc(budgetRef, {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      }).catch((error) =>
        pushToast({
          type: 'error',
          title: 'Update budget failed',
          description: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    },
    [user],
  );

  const deleteBudget = useCallback(
    async (budgetId: string) => {
      if (!user) return;
      const budgetRef = doc(firestore, 'users', user.uid, 'budgets', budgetId);
      await withFirestoreRetry(async () => {
        await deleteDoc(budgetRef);
        removeBudget(budgetId);
      }).catch((error) =>
        pushToast({
          type: 'error',
          title: 'Delete budget failed',
          description: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
    },
    [removeBudget, user],
  );

  return {
    budgets,
    loading,
    error,
    createBudget,
    updateBudget,
    deleteBudget,
  };
};
