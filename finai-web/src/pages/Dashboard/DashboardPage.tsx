import { useState } from 'react';
import { OverviewCards } from '@/components/analytics/OverviewCards';
import { SpendingTrends } from '@/components/analytics/SpendingTrends';
import { CategoryBreakdown } from '@/components/analytics/CategoryBreakdown';
import { TransactionsTable } from '@/components/transactions/TransactionsTable';
import { TransactionsFilters } from '@/components/transactions/TransactionsFilters';
import { MonthPagination } from '@/components/transactions/MonthPagination';
import { useTransactions } from '@/hooks/useTransactions';
import { LoadingBoundary } from '@/components/modals/LoadingBoundary';

const DashboardPage = () => {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const { transactions, filters, loading, updateFilters } = useTransactions({ month });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">Overview</p>
          <h1 className="text-2xl font-semibold text-secondary">Welcome back</h1>
        </div>
        <MonthPagination month={month} onChange={setMonth} />
      </div>
      <OverviewCards transactions={transactions} />
      <div className="grid gap-4 md:grid-cols-3">
        <SpendingTrends transactions={transactions} />
        <CategoryBreakdown transactions={transactions} />
      </div>
      <TransactionsFilters
        filters={filters}
        month={month}
        onMonthChange={setMonth}
        onFilterChange={updateFilters}
      />
      {loading ? (
        <LoadingBoundary message="Syncing latest transactions..." />
      ) : (
        <TransactionsTable transactions={transactions} loading={loading} />
      )}
    </div>
  );
};

export default DashboardPage;
