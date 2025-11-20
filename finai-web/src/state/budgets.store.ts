import { create } from 'zustand';

export type BudgetPeriod = 'monthly' | 'quarterly' | 'yearly';

export interface BudgetDocument {
  id: string;
  uid: string;
  name: string;
  category: string;
  limit: number;
  spent: number;
  currency: string;
  period: BudgetPeriod;
  color: string;
  createdAt: string;
  updatedAt: string;
}

interface BudgetsState {
  budgets: BudgetDocument[];
  loading: boolean;
  error?: string | null;
  setBudgets: (budgets: BudgetDocument[]) => void;
  upsertBudget: (budget: BudgetDocument) => void;
  removeBudget: (budgetId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useBudgetsStore = create<BudgetsState>((set) => ({
  budgets: [],
  loading: true,
  error: null,
  setBudgets: (budgets) => set({ budgets }),
  upsertBudget: (budget) =>
    set((state) => ({
      budgets: state.budgets.some((existing) => existing.id === budget.id)
        ? state.budgets.map((existing) => (existing.id === budget.id ? budget : existing))
        : [...state.budgets, budget],
    })),
  removeBudget: (budgetId) =>
    set((state) => ({
      budgets: state.budgets.filter((budget) => budget.id !== budgetId),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      budgets: [],
      loading: false,
      error: null,
    }),
}));
