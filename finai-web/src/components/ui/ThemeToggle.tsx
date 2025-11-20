import { Button } from './Button';
import { useSettingsStore } from '@/state/settings.store';

export const ThemeToggle = () => {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);

  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label="Toggle theme"
      onClick={() => setTheme(nextTheme)}
      className="text-slate-600 dark:text-slate-200"
    >
      {theme === 'light' ? (
        <span className="text-lg">🌙</span>
      ) : (
        <span className="text-lg">☀️</span>
      )}
      <span className="hidden md:inline text-sm">{nextTheme === 'light' ? 'Light' : 'Dark'}</span>
    </Button>
  );
};
