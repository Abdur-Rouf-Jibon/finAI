import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';

type ToastType = 'info' | 'success' | 'error';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'> & { id?: string }) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timeoutId = timersRef.current[id];
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      delete timersRef.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'> & { id?: string }) => {
      const id = toast.id ?? crypto.randomUUID();
      setToasts((prev) => [...prev, { ...toast, id }]);

      const timeout = window.setTimeout(
        () => dismissToast(id),
        toast.duration ?? (toast.type === 'error' ? 6000 : 4000),
      );
      timersRef.current[id] = timeout;
    },
    [dismissToast],
  );

  const value = useMemo(() => ({ pushToast, dismissToast }), [dismissToast, pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={clsx(
              'w-80 rounded-2xl border px-4 py-3 shadow-card backdrop-blur',
              'bg-white/90 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800/60',
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold capitalize text-secondary">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss toast"
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
                onClick={() => dismissToast(toast.id)}
              >
                ×
              </button>
            </div>
            <div className="mt-2 h-1 rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={clsx(
                  'h-full rounded-full transition-[width]',
                  toast.type === 'success' && 'bg-success',
                  toast.type === 'error' && 'bg-danger',
                  toast.type === 'info' && 'bg-primary',
                )}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
