import { LucideIcon, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/** A blank ledger page: ruled lines behind a dashed tile, never a dead end. */
export const EmptyState = ({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-16 px-6 text-center overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 ledger-rules opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="relative grid place-items-center w-16 h-16 rounded-2xl border border-dashed border-border bg-card mb-5">
        <Icon className="w-7 h-7 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h3 className="relative font-display text-2xl text-foreground">{title}</h3>
      {description && <p className="relative text-sm text-muted-foreground max-w-sm mt-2">{description}</p>}
      {action && (
        <Button onClick={action.onClick} variant="outline" className="relative mt-6 rounded-full">
          {action.label}
        </Button>
      )}
    </div>
  );
};
