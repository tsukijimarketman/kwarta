import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { appRoutes } from '@/routes';

const mobileItems = appRoutes.filter((route) => route.inMobileBar);

export const MobileNav = () => {
  const location = useLocation();
  const activeIndex = mobileItems.findIndex((item) => item.path === location.pathname);

  return (
    <nav aria-label="Primary" className="fixed bottom-0 inset-x-0 z-50 lg:hidden">
      <div className="bg-card/90 backdrop-blur-xl backdrop-saturate-150 border-t border-border pb-safe">
        <div className="relative grid grid-cols-5 h-16 px-2">
          {/* Indicator: a short ink rule that slides above the active tab. */}
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-0 h-[2px] rounded-full bg-primary transition-all duration-500 ease-out-expo',
              activeIndex < 0 && 'opacity-0'
            )}
            style={{
              width: `calc((100% - 1rem) / 5 * 0.4)`,
              left: `calc(0.5rem + (100% - 1rem) / 5 * ${Math.max(activeIndex, 0)} + (100% - 1rem) / 5 * 0.3)`,
            }}
          />
          {mobileItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-lg transition-colors',
                  isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon
                  className={cn('w-5 h-5 transition-transform duration-500 ease-out-expo', isActive ? 'text-primary -translate-y-0.5' : '')}
                  strokeWidth={1.75}
                />
                <span className="text-[11px] font-medium">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
