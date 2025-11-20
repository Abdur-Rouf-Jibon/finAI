import { useEffect, useState } from 'react';

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-xl bg-warning px-4 py-2 text-sm font-medium text-white shadow-card">
      You are offline. Some actions are disabled until connectivity returns.
    </div>
  );
};
