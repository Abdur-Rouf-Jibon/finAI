import type { TransactionDocument } from '@/state/transactions.store';
import { Card } from '@/components/ui/Card';
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/utils/format';

interface CategoryBreakdownProps {
  transactions: TransactionDocument[];
}

const COLORS = ['#2563eb', '#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#f43f5e'];

const buildData = (transactions: TransactionDocument[]) => {
  const grouped: Record<string, number> = {};
  transactions.forEach((txn) => {
    grouped[txn.category] = (grouped[txn.category] ?? 0) + txn.amount;
  });
  return Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));
};

export const CategoryBreakdown = ({ transactions }: CategoryBreakdownProps) => {
  const data = buildData(transactions).slice(0, 6);
  return (
    <Card title="Category breakdown" description="Top categories for this period">
      {data.length === 0 ? (
        <p className="text-sm text-slate-500">No data yet.</p>
      ) : (
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100}>
                  {data.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {data.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-3 text-sm text-secondary">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="flex-1">{entry.name}</span>
                <span className="font-semibold">{formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
