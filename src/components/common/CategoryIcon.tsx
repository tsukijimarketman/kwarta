import {
  Briefcase,
  Car,
  FileText,
  Film,
  HeartPulse,
  Laptop,
  ShoppingBag,
  Tag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const icons: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  laptop: Laptop,
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  film: Film,
  'file-text': FileText,
  'heart-pulse': HeartPulse,
};

interface CategoryIconProps {
  icon?: string;
  color?: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** A tinted tile carrying the category's glyph — color identifies, the icon explains. */
export const CategoryIcon = ({ icon, color = '#8b9099', className, size = 'md' }: CategoryIconProps) => {
  const Icon = (icon && icons[icon]) || Tag;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid place-items-center shrink-0 rounded-xl ring-1 ring-inset',
        size === 'md' ? 'w-10 h-10' : 'w-8 h-8 rounded-lg',
        className
      )}
      style={{
        backgroundColor: `${color}1f`,
        color,
        // ring color via CSS var so Tailwind's ring utility keeps working
        ['--tw-ring-color' as string]: `${color}33`,
      }}
    >
      <Icon
        className={cn(size === 'md' ? 'w-[18px] h-[18px]' : 'w-4 h-4', '[:root:not(.dark)_&]:brightness-[0.7]')}
        strokeWidth={1.75}
      />
    </span>
  );
};
