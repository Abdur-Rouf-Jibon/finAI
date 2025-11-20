import { Suspense, useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { ErrorBoundary } from '@/components/modals/ErrorBoundary';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { LoadingBoundary } from '@/components/modals/LoadingBoundary';
import { useSettingsStore } from '@/state/settings.store';
import { OfflineBanner } from '@/components/layout/OfflineBanner';

const ThemeInitializer = () => {
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return null;
};

const App = () => (
  <ErrorBoundary>
    <ToastProvider>
      <ThemeInitializer />
      <OfflineBanner />
      <Suspense fallback={<LoadingBoundary message="Loading FinAI experience..." />}>
        <RouterProvider router={router} />
      </Suspense>
    </ToastProvider>
  </ErrorBoundary>
);

export default App;
