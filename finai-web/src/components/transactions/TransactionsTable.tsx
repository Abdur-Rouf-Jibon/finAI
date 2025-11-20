import type { TransactionDocument } from '@/state/transactions.store';
import { formatCurrency, formatDate } from '@/utils/format';

interface TransactionsTableProps {
  transactions: TransactionDocument[];
  loading: boolean;
  onSelectTransaction?: (transaction: TransactionDocument) => void;
}

export const TransactionsTable = ({
  transactions,
  loading,
  onSelectTransaction,
}: TransactionsTableProps) => (
  <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/80 shadow-card dark:bg-slate-900/70">
    <table className="min-w-full divide-y divide-slate-100 text-left text-sm text-secondary dark:divide-slate-800">
      <thead className="bg-slate-50/60 text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-900/60">
        <tr>
          <th className="px-6 py-4 font-semibold">Date</th>
          <th className="px-6 py-4 font-semibold">Merchant</th>
          <th className="px-6 py-4 font-semibold">Category</th>
          <th className="px-6 py-4 font-semibold">Source</th>
          <th className="px-6 py-4 font-semibold text-right">Amount</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100/70 dark:divide-slate-800/60">
        {loading && (
          <tr>
            <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
              Loading transactions...
            </td>
          </tr>
        )}
        {!loading && transactions.length === 0 && (
          <tr>
            <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
              No transactions for this period.
            </td>
          </tr>
        )}
        {transactions.map((transaction) => (
          <tr
            key={transaction.id}
            className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-900/70"
            onClick={() => onSelectTransaction?.(transaction)}
          >
            <td className="px-6 py-4 font-medium">{formatDate(transaction.timestamp)}</td>
            <td className="px-6 py-4">{transaction.merchant ?? transaction.description}</td>
            <td className="px-6 py-4 capitalize text-slate-500">{transaction.category}</td>
            <td className="px-6 py-4 text-xs uppercase tracking-wide text-slate-400">
              {transaction.source}
            </td>
            <td className="px-6 py-4 text-right font-semibold text-secondary">
              {formatCurrency(transaction.amount, transaction.currency)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
