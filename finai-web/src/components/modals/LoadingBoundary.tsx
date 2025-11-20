interface LoadingBoundaryProps {
  message?: string;
}

export const LoadingBoundary = ({ message = 'Loading...' }: LoadingBoundaryProps) => (
  <div className="flex min-h-[30vh] items-center justify-center">
    <div className="glass-panel flex items-center gap-3 px-6 py-4 text-sm text-secondary">
      <span className="h-3 w-3 animate-ping rounded-full bg-primary" />
      <span>{message}</span>
    </div>
  </div>
);
