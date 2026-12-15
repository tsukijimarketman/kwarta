import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface DataCardProps {
  title?: string;
  description?: string;
  /** Small mono label on the right of the title (e.g. "By category"). Ignored if `action` is set. */
  eyebrow?: string;
  /** Right side of the header: a link or button. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The standard card: rounded surface with an optional title row. Most sections are one of these. */
export const DataCard = ({ title, description, eyebrow, action, children, className }: DataCardProps) => (
  <section className={cn('glass-card rounded-3xl p-6 sm:p-7', className)}>
    {(title || action || eyebrow) && (
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="space-y-1">
          {title && <h2 className="card-title">{title}</h2>}
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action ?? (eyebrow && <span className="eyebrow pt-0.5">{eyebrow}</span>)}
      </div>
    )}
    {children}
  </section>
);
