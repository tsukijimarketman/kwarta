import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/utils/cn';

/** Ink ↔ paper switch. The icons cross-rotate so the change feels physical. */
export const ThemeToggle = ({ className }: { className?: string }) => {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = !mounted || resolvedTheme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className={cn(
        'relative grid place-items-center w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors',
        className
      )}
    >
      <Sun
        className={cn(
          'absolute w-[18px] h-[18px] transition-all duration-500 ease-out-expo',
          isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
        )}
      />
      <Moon
        className={cn(
          'absolute w-[18px] h-[18px] transition-all duration-500 ease-out-expo',
          isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
        )}
      />
    </button>
  );
};
