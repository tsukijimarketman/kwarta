import { Transaction } from '@/types';

export type BudgetTone = 'ok' | 'near' | 'over';

/** Under 80% is on pace; 80–100% is the "ease off" zone; past 100% is over. */
export const getBudgetTone = (percentage: number): BudgetTone =>
  percentage > 100 ? 'over' : percentage >= 80 ? 'near' : 'ok';

export const dayLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Groups transactions by calendar day (order preserved) with each day's net flow. */
export const groupByDay = (transactions: Transaction[]) => {
  const groups: { day: string; items: Transaction[]; net: number }[] = [];
  for (const t of transactions) {
    const day = t.date.slice(0, 10);
    let g = groups.find((x) => x.day === day);
    if (!g) {
      g = { day, items: [], net: 0 };
      groups.push(g);
    }
    g.items.push(t);
    g.net += t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0;
  }
  return groups;
};

/** Income counts up, everything else counts down: the amount as it affects your balance. */
export const getSignedAmount = (t: Pick<Transaction, 'type' | 'amount'>) => (t.type === 'income' ? t.amount : -t.amount);
