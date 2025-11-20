import { useCallback, useEffect } from 'react';
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { firestore } from '@/services/firebase';
import {
  useTransactionsStore,
  TransactionDocument,
  TransactionFilters,
} from '@/state/transactions.store';
import {
  transactionInputSchema,
  transactionSchema,
  TransactionInputSchema,
} from '@/utils/validation';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';
import { withFirestoreRetry } from '@/utils/firestore';

interface UseTransactionsOptions {
  month?: string;
}

export const useTransactions = ({ month }: UseTransactionsOptions = {}) => {
  const { user } = useAuth();
  const {
    items,
    pending,
    filters,
    loading,
    error,
    setTransactions,
    setPending,
    setFilters,
    setLoading,
    setError,
    addTransaction,
  } = useTransactionsStore();
  const { pushToast } = useToast();

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setPending([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const baseRef = collection(firestore, 'users', user.uid, 'transactions');
    const constraints = [orderBy('timestamp', 'desc'), limit(150)];

    if (month) {
      const [year, monthIndex] = month.split('-');
      const start = new Date(Number(year), Number(monthIndex) - 1, 1);
      const end = new Date(Number(year), Number(monthIndex), 0, 23, 59, 59);
      constraints.push(where('timestamp', '>=', Timestamp.fromDate(start)));
      constraints.push(where('timestamp', '<=', Timestamp.fromDate(end)));
    }

    const q = query(baseRef, ...constraints);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const parsed: TransactionDocument[] = [];
        snapshot.forEach((docSnap) => {
          const parsedDoc = transactionSchema.safeParse({
            id: docSnap.id,
            ...docSnap.data(),
          });
          if (parsedDoc.success) {
            parsed.push(parsedDoc.data);
          }
        });
        setTransactions(parsed);
        setLoading(false);
      },
      (firestoreError) => {
        setError(firestoreError.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [month, setError, setLoading, setPending, setTransactions, user]);

  const createTransaction = useCallback(
    async (payload: TransactionInputSchema) => {
      if (!user) {
        pushToast({
          type: 'error',
          title: 'Auth required',
          description: 'Please sign in to create a transaction.',
        });
        return;
      }

      const parsed = transactionInputSchema.safeParse(payload);
      if (!parsed.success) {
        pushToast({
          type: 'error',
          title: 'Invalid transaction',
          description: parsed.error.issues[0]?.message ?? 'Unknown validation error',
        });
        return;
      }

      const collectionRef = collection(firestore, 'users', user.uid, 'transactions');
      await withFirestoreRetry(async () => {
        const docRef = await addDoc(collectionRef, {
          ...parsed.data,
          status: parsed.data.status ?? 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addTransaction({
          ...(parsed.data as TransactionDocument),
          id: docRef.id,
          uid: user.uid,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      });
    },
    [addTransaction, pushToast, user],
  );

  const confirmPendingTransaction = useCallback(
    async (transactionId: string, updates: Partial<TransactionDocument>) => {
      if (!user) return;
      const docRef = doc(firestore, 'users', user.uid, 'transactions', transactionId);

      await withFirestoreRetry(async () => {
        await updateDoc(docRef, {
          ...updates,
          status: updates.status ?? 'confirmed',
          updatedAt: serverTimestamp(),
        });
      });
    },
    [user],
  );

  const updateFilters = useCallback(
    (update: Partial<TransactionFilters>) => {
      setFilters(update);
    },
    [setFilters],
  );

  return {
    transactions: items,
    pendingTransactions: pending,
    filters,
    loading,
    error,
    createTransaction,
    confirmPendingTransaction,
    updateFilters,
  };
};
