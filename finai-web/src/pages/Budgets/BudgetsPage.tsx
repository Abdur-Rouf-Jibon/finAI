import { useBudgets } from '@/hooks/useBudgets';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatPercentage } from '@/utils/format';
import { Button } from '@/components/ui/Button';

const BudgetsPage = () => {
  const { budgets, loading } = useBudgets();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">Budgets</p>
          <h1 className="text-2xl font-semibold text-secondary">Control burn rate</h1>
        </div>
        <Button variant="outline">New budget</Button>
      </div>
      {loading ? (
        <Card title="Loading budgets">
          <p className="text-sm text-slate-500">Syncing budgets from Firestore...</p>
        </Card>
      ) : budgets.length === 0 ? (
        <Card title="No budgets configured">
          <p className="text-sm text-slate-500">Create budgets to track spend vs plan.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((budget) => {
            const progress = budget.limit ? (budget.spent / budget.limit) * 100 : 0;
            return (
              <Card
                key={budget.id}
                title={budget.name}
                description={`${budget.category} • ${budget.period}`}
                actions={<Button size="sm">Adjust</Button>}
              >
                <div className="flex items-center justify-between text-sm text-secondary">
                  <span>{formatCurrency(budget.spent, budget.currency)} spent</span>
                  <span>{formatCurrency(budget.limit, budget.currency)} limit</span>
                </div>
                <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, progress)}%`,
                      backgroundColor: budget.color,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">{formatPercentage(progress, 1)} used</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BudgetsPage;
