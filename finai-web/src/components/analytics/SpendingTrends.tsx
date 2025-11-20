import type { TransactionDocument } from '@/state/transactions.store';
import { Card } from '@/components/ui/Card';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatCurrency } from '@/utils/format';

interface SpendingTrendsProps {
  transactions: TransactionDocument[];
}

const buildChartData = (transactions: TransactionDocument[]) => {
  const grouped: Record<string, { label: string; amount: number }> = {};
  transactions.forEach((txn) => {
    const date = new Date(txn.timestamp);
    const key = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (!grouped[key]) {
      grouped[key] = { label, amount: 0 };
    }
    grouped[key].amount += txn.amount;
  });
  return Object.entries(grouped)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([, value]) => ({ date: value.label, amount: value.amount }));
};

export const SpendingTrends = ({ transactions }: SpendingTrendsProps) => {
  const data = buildChartData(transactions);

  return (
    <Card
      title="Spending trends"
      description="Daily spend for the selected period"
      className="col-span-2"
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="4 4" stroke="rgba(148,163,184,0.25)" />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
            <YAxis
              stroke="#94a3b8"
              fontSize={12}
              tickFormatter={(value) => formatCurrency(value, 'USD')}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              labelClassName="text-secondary"
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
