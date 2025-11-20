import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

interface TopbarProps {
  onMenuClick: () => void;
  onUploadClick: () => void;
}

export const Topbar = ({ onMenuClick, onUploadClick }: TopbarProps) => {
  const { profile, signOut } = useAuth();
  const [search, setSearch] = useState('');

  return (
    <header className="glass-panel mb-6 flex items-center gap-4 px-4 py-3">
      <button
        type="button"
        className="rounded-xl border border-white/10 p-2 md:hidden"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        ☰
      </button>
      <div className="relative hidden flex-1 items-center md:flex">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search transactions, merchants, budgets..."
          className="w-full rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-primary dark:border-slate-800/60 dark:bg-slate-900/70 dark:text-slate-200"
        />
        <span className="absolute right-4 text-slate-400">⌘K</span>
      </div>
      <Button variant="outline" size="sm" onClick={onUploadClick}>
        Upload Receipt
      </Button>
      <ThemeToggle />
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 px-3 py-2">
        <Avatar src={profile?.photoURL} alt={profile?.displayName} size="sm" />
        <div className="hidden text-left md:block">
          <p className="text-sm font-semibold text-secondary">
            {profile?.displayName ?? 'FinAI user'}
          </p>
          <button
            type="button"
            className="text-xs text-primary underline-offset-4 hover:underline"
            onClick={signOut}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
};
