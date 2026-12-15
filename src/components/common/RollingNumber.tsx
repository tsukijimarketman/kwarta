import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';

interface RollingNumberProps {
  /** Already-formatted value, e.g. "$60,300.00". Non-digit characters render as-is. */
  value: string;
  className?: string;
  /** Delay before the reels start turning, in ms. */
  delay?: number;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Odometer-style figure: each digit is a reel that rolls into place, rightmost
 * digits settling last — like a counting machine landing on a total.
 * Works with proportional fonts: an invisible "0" sizes every reel cell.
 */
export const RollingNumber = ({ value, className, delay = 0 }: RollingNumberProps) => {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    // Two frames so the reels paint at 0 before transitioning to the target.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setArmed(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  const chars = value.split('');
  let digitOrder = 0;

  return (
    <span className={cn('inline-flex items-baseline leading-[1.05]', className)}>
      <span className="sr-only">{value}</span>
      {chars.map((ch, i) => {
        // Keyed from the right so reels stay aligned when the value's length changes.
        const key = chars.length - i;

        if (!/\d/.test(ch)) {
          return (
            <span key={key} aria-hidden="true">
              {ch}
            </span>
          );
        }

        const target = armed ? Number(ch) : 0;
        const order = digitOrder++;

        return (
          <span key={key} aria-hidden="true" className="relative inline-block overflow-hidden">
            <span className="invisible">0</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              style={{
                transform: `translateY(-${target * 10}%)`,
                transition: `transform 1.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay + order * 55}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
