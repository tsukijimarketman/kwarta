import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';
import { getBudgetTone, type BudgetTone } from '@/utils/ledger';


const toneStroke: Record<BudgetTone, string> = {
  ok: 'stroke-primary',
  near: 'stroke-warning',
  over: 'stroke-expense',
};

const toneText: Record<BudgetTone, string> = {
  ok: 'text-foreground',
  near: 'text-warning',
  over: 'text-expense',
};

interface BudgetGaugeProps {
  percentage: number;
  size?: 'sm' | 'md';
  delay?: number;
  className?: string;
  label?: string;
}

// Arc geometry on a 120×68 canvas: a 180° sweep, radius 50.
const ARC = 'M 10 60 A 50 50 0 0 1 110 60';

/**
 * A fuel-gauge for a budget: the arc fills on mount, with a brass tick marking the
 * 80% "slow down" line. Past 100% the arc stays full and the readout turns coral.
 */
export const BudgetGauge = ({ percentage, size = 'md', delay = 0, className, label }: BudgetGaugeProps) => {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 60 + delay);
    return () => clearTimeout(t);
  }, [delay]);

  const tone = getBudgetTone(percentage);
  const filled = armed ? Math.min(percentage, 100) : 0;

  // Position of the 80% tick along the arc.
  const tickAngle = Math.PI * (1 - 0.8);
  const tx1 = 60 + Math.cos(tickAngle) * 42;
  const ty1 = 60 - Math.sin(tickAngle) * 42;
  const tx2 = 60 + Math.cos(tickAngle) * 58;
  const ty2 = 60 - Math.sin(tickAngle) * 58;

  return (
    <div
      className={cn('relative', size === 'sm' ? 'w-[104px]' : 'w-[148px]', className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percentage)}
      aria-label={label ?? 'Budget used'}
    >
      <svg viewBox="0 0 120 68" className="w-full overflow-visible" aria-hidden="true">
        <path d={ARC} className="stroke-muted" strokeWidth={size === 'sm' ? 9 : 8} fill="none" strokeLinecap="round" />
        <path
          d={ARC}
          pathLength={100}
          className={toneStroke[tone]}
          strokeWidth={size === 'sm' ? 9 : 8}
          fill="none"
          strokeLinecap="round"
          strokeDasharray="100 100"
          strokeDashoffset={100 - filled}
          style={{ transition: `stroke-dashoffset 1.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms` }}
        />
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} className="stroke-brass" strokeWidth={1.5} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center leading-none">
        <span className={cn('figure font-medium', size === 'sm' ? 'text-base' : 'text-[22px]', toneText[tone])}>
          {Math.round(percentage)}
          <span className="text-[0.6em] text-muted-foreground ml-0.5">%</span>
        </span>
      </div>
    </div>
  );
};
