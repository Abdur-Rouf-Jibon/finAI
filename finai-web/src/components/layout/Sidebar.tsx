import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import { useSettingsStore } from '@/state/settings.store';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: '📊' },
  { label: 'Transactions', to: '/transactions', icon: '💳' },
  { label: 'Chat', to: '/chat', icon: '💬' },
  { label: 'Budgets', to: '/budgets', icon: '🧾' },
  { label: 'Goals', to: '/goals', icon: '🎯' },
  { label: 'Settings', to: '/settings', icon: '⚙️' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export const Sidebar = ({ mobileOpen, onClose }: SidebarProps) => {
  const sidebarCollapsed = useSettingsStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useSettingsStore((state) => state.toggleSidebar);

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm md:hidden" onClick={onClose} />
      )}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex h-full flex-col border-r border-white/10 bg-white/80 p-4 backdrop-blur dark:bg-slate-900/70 md:static md:translate-x-0 md:w-64',
          'transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          sidebarCollapsed && 'md:w-24',
        )}
      >
        <div className="flex items-center justify-between">
          <p className="text-xl font-semibold text-primary">FinAI</p>
          <button
            type="button"
            className="hidden rounded-xl border border-white/10 px-2 py-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white md:inline-flex"
            onClick={toggleSidebar}
          >
            {sidebarCollapsed ? 'Expand' : 'Collapse'}
          </button>
          <button
            type="button"
            className="rounded-xl border border-white/10 px-2 py-1 text-xs text-slate-500 md:hidden"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <nav className="mt-6 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition hover:bg-white dark:hover:bg-slate-800',
                  sidebarCollapsed && 'md:px-3 md:justify-center',
                  isActive
                    ? 'bg-primary/10 text-primary shadow-card dark:text-white'
                    : 'text-slate-500 dark:text-slate-400',
                )
              }
            >
              <span className="text-lg">{item.icon}</span>
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-primary to-blue-600 p-4 text-white shadow-card">
          <p className="text-sm font-semibold">Need help?</p>
          <p className="text-xs text-white/80">Chat with FinAI to log expenses faster.</p>
        </div>
      </aside>
    </>
  );
};
