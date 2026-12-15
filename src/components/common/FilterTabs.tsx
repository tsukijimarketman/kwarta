import { cn } from '@/utils/cn';

interface FilterOption<T extends string> {
  value: T;
  label: string;
}

interface FilterTabsProps<T extends string> {
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function FilterTabs<T extends string>({ 
  options, 
  value, 
  onChange, 
  className 
}: FilterTabsProps<T>) {
  return (
    <div className={cn('flex items-center gap-1 p-1 rounded-full border border-border bg-card', className)}>
      {options.map((option) => (
        <button
          type="button"
          aria-pressed={value === option.value}
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-8 px-3.5 text-sm rounded-full transition-colors duration-300',
            value === option.value
              ? 'bg-foreground text-background'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
