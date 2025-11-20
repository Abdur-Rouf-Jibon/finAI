import type { ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps {
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}

export const Card = ({ title, description, actions, className, children }: CardProps) => (
  <section className={clsx('glass-panel p-6 space-y-4', className)}>
    {(title || actions) && (
      <header className="flex items-start justify-between gap-4">
        <div>
          {typeof title === 'string' ? (
            <h3 className="text-lg font-semibold text-secondary">{title}</h3>
          ) : (
            title
          )}
          {description && (
            <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>
        {actions}
      </header>
    )}
    <div>{children}</div>
  </section>
);
