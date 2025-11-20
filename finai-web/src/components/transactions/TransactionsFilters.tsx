import type { TransactionFilters } from '@/state/transactions.store';

interface TransactionsFiltersProps {
  filters: TransactionFilters;
  month: string;
  onMonthChange: (value: string) => void;
  onFilterChange: (filters: Partial<TransactionFilters>) => void;
}

const generateMonthOptions = () => {
  const options: string[] = [];
  const now = new Date();
  for (let index = 0; index < 6; index += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    options.push(value);
  }
  return options;
};

export const TransactionsFilters = ({
  filters,
  month,
  onMonthChange,
  onFilterChange,
}: TransactionsFiltersProps) => (
  <div className="glass-panel mb-6 flex flex-wrap items-center gap-3 p-4 text-sm text-secondary">
    <label className="flex items-center gap-2">
      <span className="text-xs uppercase text-slate-400">Month</span>
      <select
        value={month}
        onChange={(event) => onMonthChange(event.target.value)}
        className="rounded-xl border border-slate-200/60 bg-white/70 px-3 py-2 dark:border-slate-800/60 dark:bg-slate-900/70"
      >
        {generateMonthOptions().map((option) => (
          <option key={option} value={option}>
            {new Date(`${option}-01`).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </option>
        ))}
      </select>
    </label>
    <label className="flex items-center gap-2">
      <span className="text-xs uppercase text-slate-400">Category</span>
      <input
        value={filters.categories[0] ?? ''}
        placeholder="All"
        onChange={(event) =>
          onFilterChange({
            categories: event.target.value ? [event.target.value] : [],
          })
        }
        className="rounded-xl border border-slate-200/60 bg-white/70 px-3 py-2 dark:border-slate-800/60 dark:bg-slate-900/70"
      />
    </label>
    <label className="flex items-center gap-2">
      <span className="text-xs uppercase text-slate-400">Min Amount</span>
      <input
        type="number"
        value={filters.minAmount ?? ''}
        onChange={(event) =>
          onFilterChange({
            minAmount: event.target.value ? Number(event.target.value) : undefined,
          })
        }
        className="w-24 rounded-xl border border-slate-200/60 bg-white/70 px-3 py-2 dark:border-slate-800/60 dark:bg-slate-900/70"
      />
    </label>
  </div>
);
