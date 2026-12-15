import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Budget, Category } from '@/types';
import { BudgetGauge, DataCard, Money } from '@/components/common';
import { getBudgetTone } from '@/utils/ledger';
import { cn } from '@/utils/cn';

const toneNote = { ok: 'On pace', near: 'Ease off', over: 'Over' } as const;

interface BudgetPulseProps {
  budgets: Budget[];
  categories: Category[];
  className?: string;
}

/** Every budget as a small gauge: the month's discipline in one glance. */
export const BudgetPulse = ({ budgets, categories, className }: BudgetPulseProps) => (
  <DataCard
    title="Budget pulse"
    className={className}
    action={
      <Link
        to="/budgets"
        className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors rounded"
      >
        All budgets
        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
      </Link>
    }
  >
    <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 pt-1">
      {budgets.map((budget, index) => {
        const category = categories.find((c) => c.id === budget.categoryId);
        const percentage = (budget.spent / budget.amount) * 100;
        const tone = getBudgetTone(percentage);
        return (
          <li key={budget.id} className="flex flex-col items-center text-center">
            <BudgetGauge percentage={percentage} size="sm" delay={400 + index * 120} label={`${category?.name} budget used`} />
            <p className="mt-3 text-sm text-foreground flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category?.color }} />
              {category?.name}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              <Money amount={budget.spent} currency={budget.currency} /> / <Money amount={budget.amount} currency={budget.currency} />
            </p>
            <p className={cn('eyebrow text-[10px] mt-1.5', tone === 'over' && 'text-expense', tone === 'near' && 'text-warning')}>
              {toneNote[tone]}
            </p>
          </li>
        );
      })}
    </ul>
  </DataCard>
);
