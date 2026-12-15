import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Budget, Category } from '@/types';
import { getBudgets } from '@/services/budgetService';
import { getCategories } from '@/services/categoryService';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { BudgetGauge, CategoryIcon, ErrorState, LoadingState, PageHeader, RollingNumber } from '@/components/common';
import { getBudgetTone } from '@/utils/ledger';

const toneCopy = {
  ok: { label: 'On pace', cls: 'bg-income/10 text-income ring-income/20' },
  near: { label: 'Ease off', cls: 'bg-warning/10 text-warning ring-warning/25' },
  over: { label: 'Over budget', cls: 'bg-expense/10 text-expense ring-expense/25' },
} as const;

const Budgets = () => {
  const [budgets, setBudgets] = useState<Budget[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadBudgets() {
      try {
        const [loadedBudgets, loadedCategories] = await Promise.all([getBudgets(), getCategories()]);
        setCategories(loadedCategories);
        setBudgets(loadedBudgets);
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadBudgets();
  }, []);

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!budgets) return <LoadingState />;

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(daysInMonth - now.getDate(), 1);

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const remaining = Math.max(totalBudget - totalSpent, 0);
  const monthProgress = (now.getDate() / daysInMonth) * 100;

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Budgets"
        description="Spending limits for the month, and how you’re pacing against them."
        action={{ label: 'New budget', onClick: () => undefined, icon: Plus }}
      />

      {/* Summary: one long bar where every budget takes its share of the whole. */}
      <section aria-labelledby="budget-summary" className="glass-card rounded-3xl p-6 sm:p-8 animate-fade-in-up relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 ledger-rules opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr_1fr] md:items-end">
          <div>
            <p id="budget-summary" className="eyebrow">Left to spend this month</p>
            <p className="mt-3 font-display text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-none tracking-[-0.02em] text-foreground">
              <RollingNumber value={formatCurrency(remaining, 'USD')} delay={150} />
            </p>
          </div>
          <div>
            <p className="eyebrow">Spent</p>
            <p className="figure text-xl text-foreground mt-2">
              {formatCurrency(totalSpent, 'USD')}
              <span className="text-sm text-muted-foreground"> / {formatCurrency(totalBudget, 'USD')}</span>
            </p>
          </div>
          <div>
            <p className="eyebrow">Daily allowance</p>
            <p className="figure text-xl text-foreground mt-2">
              {formatCurrency(remaining / daysLeft, 'USD')}
              <span className="text-sm text-muted-foreground"> · {daysLeft} days left</span>
            </p>
          </div>
        </div>

        <div className="relative mt-10">
          <div className="relative">
            <div className="flex h-3 rounded-full overflow-hidden bg-muted gap-[2px]" role="img" aria-label={`${Math.round((totalSpent / totalBudget) * 100)}% of all budgets spent`}>
              {budgets.map((b, i) => {
                const c = categories.find((x) => x.id === b.categoryId);
                return (
                  <span
                    key={b.id}
                    className="h-full animate-rule-draw origin-left first:rounded-l-full"
                    style={{
                      width: `${(Math.min(b.spent, b.amount) / totalBudget) * 100}%`,
                      backgroundColor: c?.color,
                      animationDelay: `${300 + i * 120}ms`,
                    }}
                  />
                );
              })}
            </div>
            {/* Where we are in the month — spending ahead of this line means running hot. */}
            <div className="absolute -top-1.5 -bottom-1.5 w-px bg-foreground" style={{ left: `${monthProgress}%` }} aria-hidden="true">
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 eyebrow text-[10px] whitespace-nowrap text-foreground">Today</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {budgets.map((b) => {
              const c = categories.find((x) => x.id === b.categoryId);
              return (
                <span key={b.id} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c?.color }} />
                  {c?.name}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {budgets.map((budget, index) => {
          const category = categories.find((c) => c.id === budget.categoryId);
          const percentage = (budget.spent / budget.amount) * 100;
          const tone = getBudgetTone(percentage);
          const left = budget.amount - budget.spent;

          return (
            <li
              key={budget.id}
              className="glass-card-hover rounded-3xl p-6 animate-fade-in-up"
              style={{ animationDelay: `${150 + index * 90}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CategoryIcon icon={category?.icon} color={category?.color} />
                  <div>
                    <h2 className="text-[15px] font-medium text-foreground">{category?.name}</h2>
                    <p className="eyebrow text-[10px] mt-1">{budget.period}</p>
                  </div>
                </div>
                <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset', toneCopy[tone].cls)}>
                  {toneCopy[tone].label}
                </span>
              </div>

              <div className="mt-6 flex items-end gap-6">
                <BudgetGauge percentage={percentage} delay={300 + index * 120} label={`${category?.name} budget used`} />
                <dl className="flex-1 space-y-2.5 pb-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-xs text-muted-foreground">Spent</dt>
                    <dd className="figure text-[15px] text-foreground">{formatCurrency(budget.spent, budget.currency)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-xs text-muted-foreground">Limit</dt>
                    <dd className="figure text-[15px] text-muted-foreground">{formatCurrency(budget.amount, budget.currency)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-t border-border pt-2.5">
                    <dt className="text-xs text-muted-foreground">{left >= 0 ? 'Left' : 'Over by'}</dt>
                    <dd className={cn('figure text-[15px]', left >= 0 ? 'text-foreground' : 'text-expense')}>
                      {formatCurrency(Math.abs(left), budget.currency)}
                    </dd>
                  </div>
                  {left > 0 && (
                    <p className="text-[11px] text-muted-foreground text-right">
                      ≈ <span className="figure">{formatCurrency(left / daysLeft, budget.currency)}</span> a day
                    </p>
                  )}
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Budgets;
