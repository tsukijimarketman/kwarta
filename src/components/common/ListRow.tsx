import { CSSProperties, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ListRowProps {
  /** Usually a CategoryIcon. */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right side: an amount, a switch, a menu… */
  trailing?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** One line in a list (transactions, recurring items, categories, settings). Render inside a <ul>. */
export const ListRow = ({ leading, title, subtitle, trailing, className, style }: ListRowProps) => (
  <li className={cn('group flex items-center gap-3.5 py-3', className)} style={style}>
    {leading}
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-foreground truncate">{title}</p>
      {subtitle && <p className="text-xs text-muted-foreground truncate mt-0.5">{subtitle}</p>}
    </div>
    {trailing && <div className="flex items-center gap-3 shrink-0">{trailing}</div>}
  </li>
);
