import { clsx } from 'clsx';

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-14 w-14 text-lg',
};

export const Avatar = ({ src, alt = 'Avatar', size = 'md' }: AvatarProps) => {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={clsx('rounded-full object-cover ring-2 ring-white/40', sizeMap[size])}
      />
    );
  }

  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
        sizeMap[size],
      )}
    >
      {(alt ?? '?')[0]?.toUpperCase()}
    </div>
  );
};
