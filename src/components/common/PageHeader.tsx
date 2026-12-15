import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Small mono line above the title. Defaults to today's date, like a ledger page heading. */
  eyebrow?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  children?: ReactNode;
}

const today = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export const PageHeader = ({ title, description, eyebrow, action, children }: PageHeaderProps) => {
  const ActionIcon = action?.icon || Plus;

  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in">
      <div className="space-y-2">
        <p className="eyebrow">{eyebrow ?? today()}</p>
        <h1 className="page-title">{title}</h1>
        {description && <p className="text-sm text-muted-foreground max-w-prose">{description}</p>}
      </div>
      {(children || action) && (
        <div className="flex items-center gap-3">
          {children}
          {action && (
            <Button
              onClick={action.onClick}
              className="gap-2 h-10 px-4 rounded-full shadow-sm transition-transform duration-300 ease-out-expo active:scale-[0.97]"
            >
              <ActionIcon className="w-4 h-4" />
              {action.label}
            </Button>
          )}
        </div>
      )}
    </header>
  );
};
