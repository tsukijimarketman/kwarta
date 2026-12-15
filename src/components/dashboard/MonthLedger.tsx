import { useEffect, useState } from 'react';
import { ChartDataPoint, Currency } from '@/types';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface MonthLedgerProps {
  income: number;
  expenses: number;
  savingsRate: number;
  currency: Currency;
  incomeTrend: number;
  expenseTrend: number;
  history?: ChartDataPoint[];
  className?: string;
}

const LedgerLine = ({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: 'income' | 'expense';
}) => (
  <div className="flex items-baseline gap-3 py-2.5">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span aria-hidden="true" className="flex-1 h-3 dotted-leader" />
    <span className="text-right">
      <span className={cn('figure text-[15px]', tone === 'income' ? 'text-income' : 'text-foreground')}>{value}</span>
      {note && <span className="block figure text-[11px] text-muted-foreground mt-0.5">{note}</span>}
    </span>
  </div>
);

/** Six months of spending as slim columns; this month is inked in, the rest are pencil. */
const SpendHistory = ({ history, armed, currency }: { history: ChartDataPoint[]; armed: boolean; currency: Currency }) => {
  const max = Math.max(...history.map((h) => h.value));
  const avg = history.reduce((s, h) => s + h.value, 0) / history.length;

  return (
    <div className="mt-7">
      <div className="flex items-baseline justify-between mb-3">
        <span className="eyebrow">Spending, 6 months</span>
        <span className="text-[11px] text-muted-foreground">
          avg <span className="figure text-foreground">{formatCurrency(avg, currency)}</span>
        </span>
      </div>
      <ul className="relative flex items-end gap-3 h-16">
        {/* Average line */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-dashed border-brass/70"
          style={{ bottom: `${(avg / max) * 100}%` }}
        />
        {history.map((h, i) => {
          const current = i === history.length - 1;
          return (
            <li key={h.date} className="relative flex-1 h-full flex flex-col justify-end items-center group">
              <span
                className={cn(
                  'w-full rounded-[4px] transition-[height] duration-[1200ms] ease-out-expo',
                  current ? 'bg-primary' : 'bg-foreground/15 group-hover:bg-foreground/30'
                )}
                style={{ height: armed ? `${(h.value / max) * 100}%` : '0%', transitionDelay: `${i * 70}ms` }}
                title={`${h.date}: ${formatCurrency(h.value, currency)}`}
              />
            </li>
          );
        })}
      </ul>
      <ul className="flex gap-3 mt-1.5" aria-hidden="true">
        {history.map((h, i) => (
          <li key={h.date} className={cn('flex-1 text-center figure text-[10px]', i === history.length - 1 ? 'text-foreground' : 'text-muted-foreground')}>
            {h.date}
          </li>
        ))}
      </ul>
      <p className="sr-only">
        Monthly spending: {history.map((h) => `${h.date} ${formatCurrency(h.value, currency)}`).join(', ')}.
      </p>
    </div>
  );
};

/**
 * The month written up like a ledger page: entries with dotted leaders and a
 * double-ruled total, plus a cash-flow bar showing how much of income was kept.
 */
export const MonthLedger = ({
  income,
  expenses,
  savingsRate,
  currency,
  incomeTrend,
  expenseTrend,
  history = [],
  className,
}: MonthLedgerProps) => {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 500);
    return () => clearTimeout(t);
  }, []);

  const net = income - expenses;
  const spentShare = income > 0 ? Math.min((expenses / income) * 100, 100) : 0;
  const month = new Date().toLocaleDateString('en-US', { month: 'long' });

  return (
    <section aria-labelledby="month-ledger-title" className={cn('glass-card rounded-3xl p-6 sm:p-7 flex flex-col', className)}>
      <div className="flex items-baseline justify-between">
        <h2 id="month-ledger-title" className="card-title">
          This month
        </h2>
        <span className="eyebrow">{month}</span>
      </div>

      <div className="mt-4">
        <LedgerLine
          label="Money in"
          value={`+${formatCurrency(income, currency)}`}
          note={`▲ ${incomeTrend}% vs last month`}
          tone="income"
        />
        <LedgerLine
          label="Money out"
          value={`−${formatCurrency(expenses, currency)}`}
          note={`▲ ${expenseTrend}% vs last month`}
          tone="expense"
        />
      </div>

      {/* Accountant's double rule above the total. */}
      <div aria-hidden="true" className="mt-1 space-y-[3px]">
        <div className="h-px bg-foreground/70" />
        <div className="h-px bg-foreground/70" />
      </div>

      <div className="flex items-baseline justify-between pt-3">
        <span className="text-sm font-medium text-foreground">Kept</span>
        <span className="font-display text-[2rem] leading-none text-foreground tracking-[-0.01em]">
          <span className="figure font-sans text-[0.7em] align-baseline mr-0.5 text-income">+</span>
          {formatCurrency(net, currency)}
        </span>
      </div>

      {history.length > 0 && <SpendHistory history={history} armed={armed} currency={currency} />}

      <div className="mt-auto pt-7">
        <div className="flex items-baseline justify-between mb-2">
          <span className="eyebrow">Cash flow</span>
          <span className="text-xs text-muted-foreground">
            <span className="figure text-foreground">{formatPercentage(savingsRate)}</span> of income saved
          </span>
        </div>
        <div
          className="relative h-2.5 rounded-full bg-income/20 overflow-hidden"
          role="img"
          aria-label={`Spent ${Math.round(spentShare)}% of income, saved ${formatPercentage(savingsRate)}`}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-foreground/80 transition-[width] duration-[1400ms] ease-out-expo"
            style={{ width: armed ? `${spentShare}%` : '0%' }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-foreground/80" /> Spent
          </span>
          <span className="inline-flex items-center gap-1.5">
            Saved <span className="w-2 h-2 rounded-full bg-income/40" />
          </span>
        </div>
      </div>
    </section>
  );
};
