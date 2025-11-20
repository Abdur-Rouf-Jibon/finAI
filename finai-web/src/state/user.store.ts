import type { User } from 'firebase/auth';
import { create } from 'zustand';

export type OnboardingStatus = 'pending' | 'completed';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  onboardingStatus: OnboardingStatus;
  createdAt: string;
  lastLoginAt: string;
}

export interface UserState {
  firebaseUser?: User | null;
  profile?: UserProfile | null;
  loading: boolean;
  error?: string | null;
  setFirebaseUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  firebaseUser: null,
  profile: null,
  loading: true,
  error: null,
  setFirebaseUser: (firebaseUser) => set({ firebaseUser }),
  setProfile: (profile) => set({ profile, loading: false }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      firebaseUser: null,
      profile: null,
      loading: false,
      error: null,
    }),
}));
