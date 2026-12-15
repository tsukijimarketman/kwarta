import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder page while a page's data loads: a title and a few card shapes. */
export const LoadingState = () => (
  <div role="status" aria-label="Loading" className="space-y-8 animate-fade-in">
    <div className="space-y-3">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="h-10 w-72 max-w-full" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Skeleton className="h-64 rounded-3xl lg:col-span-2" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
    <Skeleton className="h-40 rounded-3xl" />
  </div>
);
