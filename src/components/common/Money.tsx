import { Currency } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface MoneyProps {
  amount: number;
  currency?: Currency;
  /** Show "+" / "−" and color gains in ledger green. Use for transactions and changes. */
  signed?: boolean;
  className?: string;
}

/** Every amount in the app goes through here: mono tabular figures and a true minus sign. */
export const Money = ({ amount, currency = 'USD', signed = false, className }: MoneyProps) => {
  const isGain = amount >= 0;
  const sign = signed ? (isGain ? '+' : '−') : amount < 0 ? '−' : '';

  return (
    <span className={cn('figure whitespace-nowrap', signed && isGain && 'text-income', className)}>
      {sign}
      {formatCurrency(Math.abs(amount), currency)}
    </span>
  );
};
