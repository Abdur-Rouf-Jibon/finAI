import { useGoals } from '@/hooks/useGoals';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatPercentage } from '@/utils/format';
import { Button } from '@/components/ui/Button';

const GoalsPage = () => {
  const { goals, loading } = useGoals();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">Goals</p>
          <h1 className="text-2xl font-semibold text-secondary">Stay on track</h1>
        </div>
        <Button variant="outline">New goal</Button>
      </div>
      {loading ? (
        <Card title="Loading goals">
          <p className="text-sm text-slate-500">Syncing goals from Firestore...</p>
        </Card>
      ) : goals.length === 0 ? (
        <Card title="No goals yet">
          <p className="text-sm text-slate-500">Create saving goals to unlock insights.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => {
            const progress = goal.targetAmount
              ? (goal.currentAmount / goal.targetAmount) * 100
              : 0;
            return (
              <Card
                key={goal.id}
                title={goal.name}
                description={`Due ${new Date(goal.deadline).toLocaleDateString()}`}
                actions={<Button size="sm">Update</Button>}
              >
                <div className="flex items-center justify-between text-sm text-secondary">
                  <span>{formatCurrency(goal.currentAmount, goal.currency)} saved</span>
                  <span>{formatCurrency(goal.targetAmount, goal.currency)} target</span>
                </div>
                <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-success"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">{formatPercentage(progress, 1)} reached</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GoalsPage;
