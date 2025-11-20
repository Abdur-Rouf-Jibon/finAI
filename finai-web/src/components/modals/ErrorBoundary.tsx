import { Component, Suspense, useCallback, useState, useTransition } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Error boundary caught', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="glass-panel max-w-md space-y-4 p-8 text-center">
            <h1 className="text-2xl font-semibold text-secondary">Something went wrong</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {this.state.error?.message ?? 'Unexpected error. Please retry.'}
            </p>
            <Button onClick={this.handleReset}>Retry</Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export const AsyncBoundary = ({ children, fallback }: { children: ReactNode; fallback: ReactNode }) => (
  <Suspense fallback={fallback}>{children}</Suspense>
);

export const useRetry = (operation: () => Promise<void>) => {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const retry = useCallback(() => {
    startTransition(async () => {
      try {
        setError(null);
        await operation();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    });
  }, [operation, startTransition]);

  return { retry, pending, error };
};
