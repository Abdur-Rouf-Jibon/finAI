import type { TransactionDocument } from '@/state/transactions.store';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatNumber, formatPercentage } from '@/utils/format';

interface OverviewCardsProps {
  transactions: TransactionDocument[];
}

const calculateInsights = (transactions: TransactionDocument[]) => {
  const totalSpend = transactions.reduce((sum, txn) => sum + txn.amount, 0);
  const average = transactions.length ? totalSpend / transactions.length : 0;
  const topCategory = transactions.reduce<Record<string, number>>((map, txn) => {
    map[txn.category] = (map[txn.category] ?? 0) + txn.amount;
    return map;
  }, {});
  const [category, value] = Object.entries(topCategory).sort((a, b) => b[1] - a[1])[0] ?? [];
  return {
    totalSpend,
    average,
    topCategory: category,
    topCategoryValue: value,
  };
};

export const OverviewCards = ({ transactions }: OverviewCardsProps) => {
  const { totalSpend, average, topCategory, topCategoryValue } = calculateInsights(transactions);
  const share = totalSpend ? ((topCategoryValue ?? 0) / totalSpend) * 100 : 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card title="Total spend" description="Actual synced spend for selected period">
        <p className="text-3xl font-semibold text-secondary">{formatCurrency(totalSpend)}</p>
        <p className="text-xs text-slate-500">Includes all confirmed sources</p>
      </Card>
      <Card title="Average transaction" description="Mean value per transaction">
        <p className="text-3xl font-semibold text-secondary">{formatCurrency(average)}</p>
        <p className="text-xs text-slate-500">Based on {formatNumber(transactions.length)} records</p>
      </Card>
        <Card title="Top category" description={topCategory ?? 'No activity'}>
          <p className="text-3xl font-semibold text-secondary">
            {formatCurrency(topCategoryValue ?? 0)}{' '}
            {topCategory && (
              <span className="text-base text-slate-500">{formatPercentage(share, 1)}</span>
            )}
          </p>
        <p className="text-xs text-slate-500">Share of total spend</p>
      </Card>
    </div>
  );
};
