import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { auth, firestore } from '@/services/firebase';
import { useUserStore } from '@/state/user.store';
import type { UserProfile } from '@/state/user.store';
import { userProfileSchema } from '@/utils/validation';
import { useToast } from '@/components/ui/ToastProvider';
import { normalizeTimestamp } from '@/utils/firestore';

interface UseAuthResponse {
  user: User | null | undefined;
  profile: UserProfile | null | undefined;
  loading: boolean;
  token: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

export const useAuth = (): UseAuthResponse => {
  const [token, setToken] = useState<string | null>(null);
  const { pushToast } = useToast();
  const { firebaseUser, profile, setFirebaseUser, setProfile, setLoading, loading } =
    useUserStore();

  const hydrateProfile = useCallback(
    async (user: User) => {
      const profileRef = doc(firestore, 'users', user.uid);
      const existing = await getDoc(profileRef);

      if (!existing.exists()) {
        const payload: UserProfile = {
          uid: user.uid,
          email: user.email ?? '',
          displayName: user.displayName ?? 'FinAI user',
          photoURL: user.photoURL ?? undefined,
          onboardingStatus: 'pending',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
        await setDoc(profileRef, {
          ...payload,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
      } else {
        await updateDoc(profileRef, {
          lastLoginAt: serverTimestamp(),
        });
      }
    },
    [],
  );

  useEffect(() => {
    setLoading(true);
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (user) => {
        setFirebaseUser(user);

        if (!user) {
          setProfile(null);
          setToken(null);
          setLoading(false);
          unsubscribeProfile?.();
          return;
        }

        await hydrateProfile(user);
        const tokenValue = await user.getIdToken(true);
        setToken(tokenValue);

        const profileRef = doc(firestore, 'users', user.uid);
        unsubscribeProfile = onSnapshot(
          profileRef,
          (snapshot) => {
            const data = snapshot.data();
            const normalized = data
              ? {
                  ...data,
                  createdAt: normalizeTimestamp(data.createdAt),
                  lastLoginAt: normalizeTimestamp(data.lastLoginAt),
                }
              : null;
            const parsed = userProfileSchema.safeParse(normalized);
            if (parsed.success) {
              setProfile(parsed.data);
            } else {
              pushToast({
                type: 'error',
                title: 'Invalid profile data',
                description: 'Please retry or contact support.',
              });
            }
            setLoading(false);
          },
          (error) => {
            pushToast({
              type: 'error',
              title: 'Profile sync failed',
              description: error.message,
            });
            setLoading(false);
          },
        );
      },
      (error) => {
        pushToast({
          type: 'error',
          title: 'Authentication error',
          description: error.message,
        });
        setLoading(false);
      },
    );

    return () => {
      unsubscribeAuth();
      unsubscribeProfile?.();
    };
  }, [hydrateProfile, pushToast, setFirebaseUser, setLoading, setProfile]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (error) {
      pushToast({
        type: 'error',
        title: 'Sign-in failed',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }, [pushToast]);

  const refreshToken = useCallback(async () => {
    if (!firebaseUser) return;
    const freshToken = await firebaseUser.getIdToken(true);
    setToken(freshToken);
  }, [firebaseUser]);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      setToken(null);
      setProfile(null);
    } catch (error) {
      pushToast({
        type: 'error',
        title: 'Sign-out failed',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }, [pushToast, setProfile]);

  return {
    user: firebaseUser,
    profile,
    loading,
    token,
    signInWithGoogle,
    signOut,
    refreshToken,
  };
};
