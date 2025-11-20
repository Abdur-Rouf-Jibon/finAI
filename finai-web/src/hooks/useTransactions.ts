import { useCallback, useEffect, useMemo } from 'react';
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
  type QueryConstraint,
} from 'firebase/firestore';
import { firestore } from '@/services/firebase';
import {
  useTransactionsStore,
  type TransactionDocument,
  type TransactionFilters,
} from '@/state/transactions.store';
import {
  transactionInputSchema,
  transactionSchema,
  type TransactionInputSchema,
} from '@/utils/validation';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';
import { normalizeTimestamp, withFirestoreRetry } from '@/utils/firestore';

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
    const constraints: QueryConstraint[] = [orderBy('timestamp', 'desc'), limit(150)];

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
            const data = docSnap.data();
            const parsedDoc = transactionSchema.safeParse({
              id: docSnap.id,
              ...data,
              timestamp: normalizeTimestamp(data.timestamp),
              createdAt: normalizeTimestamp(data.createdAt),
              updatedAt: normalizeTimestamp(data.updatedAt),
            });
          if (parsedDoc.success) {
            parsed.push(parsedDoc.data);
          }
        });
        setTransactions(parsed);
        setPending(parsed.filter((transaction) => transaction.status === 'pending'));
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
          timestamp: Timestamp.fromDate(new Date(parsed.data.timestamp)),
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

  const filteredTransactions = useMemo(
    () =>
      items.filter((transaction) => {
        if (filters.categories.length && !filters.categories.includes(transaction.category)) {
          return false;
        }
        if (filters.minAmount && transaction.amount < filters.minAmount) {
          return false;
        }
        if (filters.maxAmount && transaction.amount > filters.maxAmount) {
          return false;
        }
        const timestamp = new Date(transaction.timestamp).getTime();
        if (filters.dateRange?.start && timestamp < new Date(filters.dateRange.start).getTime()) {
          return false;
        }
        if (filters.dateRange?.end && timestamp > new Date(filters.dateRange.end).getTime()) {
          return false;
        }
        return true;
      }),
    [filters, items],
  );

  return {
    transactions: filteredTransactions,
    pendingTransactions: pending,
    filters,
    loading,
    error,
    createTransaction,
    confirmPendingTransaction,
    updateFilters,
  };
};
