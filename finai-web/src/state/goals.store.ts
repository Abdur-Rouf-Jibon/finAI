import { create } from 'zustand';

export interface GoalDocument {
  id: string;
  uid: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline: string;
  createdAt: string;
  updatedAt: string;
}

interface GoalsState {
  goals: GoalDocument[];
  loading: boolean;
  error?: string | null;
  setGoals: (goals: GoalDocument[]) => void;
  upsertGoal: (goal: GoalDocument) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useGoalsStore = create<GoalsState>((set) => ({
  goals: [],
  loading: true,
  error: null,
  setGoals: (goals) => set({ goals }),
  upsertGoal: (goal) =>
    set((state) => ({
      goals: state.goals.some((existing) => existing.id === goal.id)
        ? state.goals.map((existing) => (existing.id === goal.id ? goal : existing))
        : [...state.goals, goal],
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
