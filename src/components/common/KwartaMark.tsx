import { cn } from '@/utils/cn';

interface KwartaMarkProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { box: 'w-8 h-8 rounded-[10px] text-[22px]', word: 'text-[22px]' },
  md: { box: 'w-9 h-9 rounded-xl text-[25px]', word: 'text-[26px]' },
  lg: { box: 'w-14 h-14 rounded-2xl text-[40px]', word: 'text-5xl' },
};

/** Monogram: an italic serif K resting on a brass ledger rule. */
export const KwartaMark = ({ className, showWordmark = true, size = 'md' }: KwartaMarkProps) => {
  const s = sizes[size];

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'relative grid place-items-center shrink-0 bg-primary text-primary-foreground font-display italic leading-none overflow-hidden',
          s.box
        )}
      >
        <span className="-mt-[0.08em]">K</span>
        <span className="absolute left-[22%] right-[22%] bottom-[20%] h-px bg-brass" />
      </span>
      {showWordmark && (
        <span className={cn('font-display leading-none tracking-[-0.01em] text-foreground', s.word)}>
          Kwarta
        </span>
      )}
    </span>
  );
};
