import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { ChevronLeft, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { KwartaMark } from '@/components/common';
import { LogoutModal } from './LogoutModal';
import { appRoutes } from '@/routes';

const mainRoutes = appRoutes.filter((route) => route.section === 'main');
const footerRoutes = appRoutes.filter((route) => route.section === 'footer');

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

// nav-link is h-10 (40px) with 4px gaps: the indicator rides on this pitch.
const ITEM_PITCH = 44;

export const Sidebar = ({ collapsed, onToggle }: SidebarProps) => {
  const location = useLocation();
  const { user } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const activeIndex = mainRoutes.findIndex((item) => item.path === location.pathname);
  const initials = user?.username.slice(0, 2).toUpperCase() || 'U';

  return (
    <>
      <aside
        aria-label="Primary"
        className={cn(
          'fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border hidden lg:flex flex-col',
          'transition-[width] duration-500 ease-out-expo',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {/* Brand */}
        <div className={cn('flex items-center h-16 px-5', collapsed && 'justify-center px-0')}>
          <Link to="/" aria-label="Kwarta home" className="rounded-xl">
            <KwartaMark showWordmark={!collapsed} />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 pt-4 overflow-y-auto overflow-x-hidden">
          {!collapsed && <p className="eyebrow px-3 mb-3">Ledger</p>}
          <div className="relative space-y-1">
            {/* Sliding marker: a short brass-capped bar that glides to the active page. */}
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-0 right-0 h-10 rounded-lg bg-sidebar-accent transition-all duration-500 ease-out-expo',
                activeIndex < 0 && 'opacity-0'
              )}
              style={{ transform: `translateY(${Math.max(activeIndex, 0) * ITEM_PITCH}px)` }}
            >
              <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-primary" />
            </span>

            {mainRoutes.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'nav-link hover:bg-transparent',
                    isActive && 'active',
                    collapsed && 'justify-center px-0'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      'w-[18px] h-[18px] shrink-0 transition-colors',
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    )}
                    strokeWidth={1.75}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-sidebar-border space-y-1">
          {footerRoutes.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={cn('nav-link', isActive && 'active bg-sidebar-accent', collapsed && 'justify-center px-0')}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-[18px] h-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          <div className={cn('flex items-center gap-3 p-2 mt-2 rounded-xl', collapsed && 'justify-center p-0 py-2')}>
            <Avatar className="w-9 h-9 ring-1 ring-border">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate capitalize">{user?.username}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(true)}
                  aria-label="Log out"
                  title="Log out"
                  className="grid place-items-center w-8 h-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          {collapsed && (
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              aria-label="Log out"
              title="Log out"
              className="nav-link w-full justify-center px-0 hover:text-destructive"
            >
              <LogOut className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Collapse handle */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="absolute -right-3 top-[76px] grid place-items-center w-6 h-6 rounded-full border border-sidebar-border bg-sidebar text-muted-foreground hover:text-foreground shadow-sm transition-colors"
        >
          <ChevronLeft className={cn('w-3.5 h-3.5 transition-transform duration-500 ease-out-expo', collapsed && 'rotate-180')} />
        </button>
      </aside>

      <LogoutModal open={showLogoutModal} onOpenChange={setShowLogoutModal} />
    </>
  );
};
