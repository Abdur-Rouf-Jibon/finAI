import { useState } from 'react';
import { TransactionsFilters } from '@/components/transactions/TransactionsFilters';
import { TransactionsTable } from '@/components/transactions/TransactionsTable';
import { MonthPagination } from '@/components/transactions/MonthPagination';
import { useTransactions } from '@/hooks/useTransactions';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/utils/format';

const TransactionsPage = () => {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const {
    transactions,
    pendingTransactions,
    filters,
    loading,
    updateFilters,
  } = useTransactions({ month });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">Transactions</p>
          <h1 className="text-2xl font-semibold text-secondary">Real-time ledger</h1>
        </div>
        <MonthPagination month={month} onChange={setMonth} />
      </div>

      {pendingTransactions.length > 0 && (
        <Card title="Pending receipts" description="Confirm OCR/AI drafts before they post.">
          <div className="space-y-3">
            {pendingTransactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between rounded-2xl bg-slate-50/80 px-4 py-3 text-sm text-secondary dark:bg-slate-900/60"
              >
                <div>
                  <p className="font-semibold">{txn.description}</p>
                  <p className="text-xs text-slate-500">
                    {txn.category} • {new Date(txn.timestamp).toLocaleString()}
                  </p>
                </div>
                <span className="font-semibold text-primary">
                  {formatCurrency(txn.amount, txn.currency)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <TransactionsFilters
        filters={filters}
        month={month}
        onMonthChange={setMonth}
        onFilterChange={updateFilters}
      />
      <TransactionsTable transactions={transactions} loading={loading} />
    </div>
  );
};

export default TransactionsPage;
