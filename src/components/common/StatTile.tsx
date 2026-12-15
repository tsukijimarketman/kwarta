import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface StatTileProps {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  className?: string;
}

/** A small labelled figure: summary rows on Transactions, Recurring and Statistics. */
export const StatTile = ({ label, value, note, className }: StatTileProps) => (
  <div className={cn('glass-card rounded-2xl p-5 min-w-0', className)}>
    <p className="eyebrow">{label}</p>
    <div className="figure text-xl sm:text-2xl text-foreground mt-2 truncate">{value}</div>
    {note && <p className="text-xs text-muted-foreground mt-1">{note}</p>}
  </div>
);
