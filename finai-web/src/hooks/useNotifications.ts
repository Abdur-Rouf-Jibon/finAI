import { useCallback, useEffect, useState } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { doc, setDoc } from 'firebase/firestore';
import { firestore, messaging } from '@/services/firebase';
import { useSettingsStore } from '@/state/settings.store';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';

const supportsNotification = typeof window !== 'undefined' && 'Notification' in window;

export const useNotifications = () => {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled);
  const setFcmToken = useSettingsStore((state) => state.setFcmToken);
  const [permission, setPermission] = useState<NotificationPermission>(
    supportsNotification ? Notification.permission : 'default',
  );

  const requestPermission = useCallback(async () => {
    if (!messaging || !user || !supportsNotification) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result !== 'granted') {
      pushToast({
        type: 'error',
        title: 'Notifications blocked',
        description: 'Enable notifications in browser settings to receive alerts.',
      });
      return;
    }

    try {
      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      });
      setFcmToken(token);
      setNotificationsEnabled(true);
      await setDoc(
        doc(firestore, 'users', user.uid),
        { fcmToken: token },
        { merge: true },
      );
      pushToast({ type: 'success', title: 'Notifications enabled' });
    } catch (error) {
      pushToast({
        type: 'error',
        title: 'FCM error',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }, [messaging, pushToast, setFcmToken, setNotificationsEnabled, user]);

  useEffect(() => {
    if (!messaging || !supportsNotification) return;
    const unsubscribe = onMessage(messaging, (payload) => {
      pushToast({
        type: 'info',
        title: payload.notification?.title ?? 'FinAI alert',
        description: payload.notification?.body,
      });
    });
    return () => unsubscribe();
  }, [pushToast]);

  return {
    permission,
    notificationsEnabled,
    requestPermission,
  };
};
