import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { CategoryBreakdown } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/utils/cn';
import { DataCard } from '@/components/common';

interface ExpenseChartProps {
  data: CategoryBreakdown[];
  className?: string;
}

/**
 * Where the money went. Slices and legend rows share one hover state: point at
 * either and the rest recede, and the centre reads out that category.
 */
export const ExpenseChart = ({ data, className }: ExpenseChartProps) => {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const sorted = [...data].sort((a, b) => b.amount - a.amount);
  const total = sorted.reduce((sum, item) => sum + item.amount, 0);
  const focus = active != null ? sorted[active] : null;
  const share = (amount: number) => (total ? Math.round((amount / total) * 100) : 0);

  return (
    <DataCard title="Where it went" eyebrow="By category" className={cn('flex flex-col', className)}>
      <div className="flex flex-1 flex-col sm:flex-row lg:flex-col items-center justify-center gap-6 lg:gap-8">
        <div className="relative w-[188px] h-[188px] lg:w-[208px] lg:h-[208px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sorted}
                dataKey="amount"
                nameKey="categoryName"
                cx="50%"
                cy="50%"
                innerRadius="72%"
                outerRadius="96%"
                paddingAngle={2.5}
                cornerRadius={4}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                isAnimationActive={!reduced}
                animationBegin={300}
                animationDuration={1300}
                animationEasing="ease-out"
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                {sorted.map((entry, i) => (
                  <Cell
                    key={entry.categoryId}
                    fill={entry.color}
                    style={{ transition: 'opacity 0.35s ease', outline: 'none' }}
                    opacity={active == null || active === i ? 1 : 0.28}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center" aria-live="polite">
            <div>
              <p className="eyebrow text-[10px] max-w-[110px] truncate">{focus ? focus.categoryName : 'Spent'}</p>
              <p className="figure text-xl text-foreground mt-1">{formatCurrency(focus ? focus.amount : total, 'USD')}</p>
              {focus && <p className="figure text-[11px] text-muted-foreground mt-0.5">{share(focus.amount)}% of total</p>}
            </div>
          </div>
        </div>

        <ul className="w-full space-y-1" onMouseLeave={() => setActive(null)}>
          {sorted.map((item, i) => {
            const pct = share(item.amount);
            return (
              <li key={item.categoryId}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    'w-full rounded-lg px-2 py-2 text-left transition-opacity duration-300',
                    active != null && active !== i && 'opacity-40'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-foreground flex-1 truncate">{item.categoryName}</span>
                    <span className="figure text-sm text-foreground">{formatCurrency(item.amount, 'USD')}</span>
                    <span className="figure text-[11px] text-muted-foreground w-8 text-right">{pct}%</span>
                  </span>
                  <span className="mt-1.5 ml-[18px] block h-[3px] rounded-full bg-muted overflow-hidden">
                    <span
                      className="block h-full rounded-full animate-rule-draw origin-left"
                      style={{ width: `${pct}%`, backgroundColor: item.color, animationDelay: `${500 + i * 90}ms` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </DataCard>
  );
};
