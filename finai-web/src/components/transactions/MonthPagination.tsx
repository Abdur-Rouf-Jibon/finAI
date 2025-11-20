interface MonthPaginationProps {
  month: string;
  onChange: (value: string) => void;
}

const shiftMonth = (month: string, delta: number) => {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(year, monthIndex - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export const MonthPagination = ({ month, onChange }: MonthPaginationProps) => (
  <div className="flex items-center justify-end gap-3 text-xs text-slate-500">
    <button
      type="button"
      className="rounded-xl border border-slate-200/60 px-3 py-2 text-secondary dark:border-slate-700"
      onClick={() => onChange(shiftMonth(month, -1))}
    >
      Previous
    </button>
    <span className="text-sm font-semibold text-secondary">
      {new Date(`${month}-01`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
    </span>
    <button
      type="button"
      className="rounded-xl border border-slate-200/60 px-3 py-2 text-secondary dark:border-slate-700"
      onClick={() => onChange(shiftMonth(month, 1))}
    >
      Next
    </button>
  </div>
);
