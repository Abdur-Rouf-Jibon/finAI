import { create } from 'zustand';

export type TransactionSource = 'manual' | 'chat' | 'ocr';
export type TransactionStatus = 'pending' | 'confirmed' | 'failed';

export interface TransactionDocument {
  id: string;
  uid: string;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant?: string;
  timestamp: string;
  source: TransactionSource;
  status: TransactionStatus;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFilters {
  dateRange?: { start?: string; end?: string };
  categories: string[];
  minAmount?: number;
  maxAmount?: number;
}

interface TransactionsState {
  items: TransactionDocument[];
  pending: TransactionDocument[];
  filters: TransactionFilters;
  loading: boolean;
  error?: string | null;
  setTransactions: (items: TransactionDocument[]) => void;
  addTransaction: (item: TransactionDocument) => void;
  updateTransaction: (item: TransactionDocument) => void;
  setPending: (pending: TransactionDocument[]) => void;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFilters: TransactionFilters = {
  categories: [],
};

export const useTransactionsStore = create<TransactionsState>((set) => ({
  items: [],
  pending: [],
  filters: initialFilters,
  loading: true,
  error: null,
  setTransactions: (items) => set({ items }),
  addTransaction: (item) =>
    set((state) => ({
      items: [item, ...state.items.filter((existing) => existing.id !== item.id)],
    })),
  updateTransaction: (item) =>
    set((state) => ({
      items: state.items.map((existing) => (existing.id === item.id ? item : existing)),
      pending: state.pending.filter((pending) => pending.id !== item.id),
    })),
  setPending: (pending) => set({ pending }),
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      items: [],
      pending: [],
      filters: initialFilters,
      loading: false,
      error: null,
    }),
}));
