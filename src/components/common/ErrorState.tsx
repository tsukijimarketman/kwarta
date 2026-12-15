import { AlertTriangle } from 'lucide-react';
import { EmptyState } from './EmptyState';

/** Shown when a page's data can't be loaded. */
export const ErrorState = ({ message }: { message: string }) => (
  <div className="glass-card rounded-3xl">
    <EmptyState
      icon={AlertTriangle}
      title="Couldn’t load this page"
      description={message}
      action={{ label: 'Try again', onClick: () => window.location.reload() }}
    />
  </div>
);
