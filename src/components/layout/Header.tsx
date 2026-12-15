import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, LogOut, Menu, Settings } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/contexts/AuthContext';
import { Budget, DashboardSummary } from '@/types';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { KwartaMark, ThemeToggle } from '@/components/common';
import { appRoutes } from '@/routes';
import { cn } from '@/utils/cn';
import { LogoutModal } from './LogoutModal';

interface HeaderProps {
  summary: DashboardSummary | null;
  budgets: Budget[];
}

type TickerItem = { label: string; value: string; delta?: { text: string; up: boolean } };

const TickerRun = ({ items, hidden }: { items: TickerItem[]; hidden?: boolean }) => (
  <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
    {items.map((item) => (
      <li key={item.label} className="flex items-center gap-2 px-5 whitespace-nowrap">
        <span className="eyebrow text-[10px]">{item.label}</span>
        <span className="figure text-[13px] text-foreground">{item.value}</span>
        {item.delta && (
          <span className={cn('figure text-[11px]', item.delta.up ? 'text-income' : 'text-expense')}>
            {item.delta.up ? '▲' : '▼'} {item.delta.text}
          </span>
        )}
        <span aria-hidden="true" className="ml-5 h-1 w-1 rounded-full bg-brass/60" />
      </li>
    ))}
  </ul>
);

export const Header = ({ summary, budgets }: HeaderProps) => {
  const { user } = useAuth();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = user?.username.slice(0, 2).toUpperCase() || 'U';

  // The month at a glance, read like a market board.
  const tickerItems: TickerItem[] = [];
  if (summary) {
    const { stats, trends, categoryBreakdown } = summary;
    const now = new Date();
    const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
    const topCategory = [...categoryBreakdown].sort((a, b) => b.amount - a.amount)[0];
    const overBudgetCount = budgets.filter((b) => b.spent > b.amount).length;

    tickerItems.push(
      { label: 'Net worth', value: formatCurrency(stats.totalBalance, stats.currency), delta: { text: `${trends.balance}%`, up: true } },
      { label: 'Income MTD', value: formatCurrency(stats.monthlyIncome, stats.currency), delta: { text: `${trends.income}%`, up: true } },
      { label: 'Spent MTD', value: formatCurrency(stats.monthlyExpenses, stats.currency), delta: { text: `${trends.expenses}%`, up: false } },
      { label: 'Net flow', value: `+${formatCurrency(stats.monthlyIncome - stats.monthlyExpenses, stats.currency)}` },
      { label: 'Savings rate', value: formatPercentage(stats.savingsRate) }
    );
    if (topCategory) {
      tickerItems.push({ label: 'Top spend', value: `${topCategory.categoryName} ${formatCurrency(topCategory.amount, stats.currency)}` });
    }
    if (budgets.length > 0) {
      tickerItems.push({ label: 'Budgets', value: `${budgets.length - overBudgetCount} on track · ${overBudgetCount} over` });
    }
    tickerItems.push({ label: 'Period', value: `${daysLeft} days left` });
  }

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/75 backdrop-blur-xl backdrop-saturate-150">
        <div className="flex items-center gap-3 h-full px-4 lg:px-6">
          {/* Mobile: menu + brand (the sidebar is hidden below lg) */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="lg:hidden grid place-items-center w-9 h-9 -ml-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sidebar border-sidebar-border p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="h-16 px-5 flex items-center">
                <KwartaMark />
              </div>
              <nav className="px-3 pt-2 space-y-1" aria-label="Mobile">
                <p className="eyebrow px-3 mb-3">Ledger</p>
                {appRoutes.map((route) => {
                  const Icon = route.icon;
                  const isActive = location.pathname === route.path;
                  return (
                    <Link
                      key={route.path}
                      to={route.path}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn('nav-link', isActive && 'active bg-sidebar-accent')}
                    >
                      <Icon className={cn('w-[18px] h-[18px]', isActive ? 'text-primary' : 'text-muted-foreground')} strokeWidth={1.75} />
                      {route.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
          <Link to="/" className="lg:hidden rounded-lg" aria-label="Kwarta home">
            <KwartaMark size="sm" />
          </Link>

          {/* Ticker tape (md+). The duplicated run makes the loop seamless; it pauses on hover. */}
          <div className="group hidden md:flex flex-1 min-w-0 overflow-hidden mask-fade-x" role="region" aria-label="This month at a glance">
            {tickerItems.length > 0 && (
              <div className="flex w-max animate-ticker group-hover:[animation-play-state:paused] motion-reduce:animate-none">
                <TickerRun items={tickerItems} />
                <TickerRun items={tickerItems} hidden />
              </div>
            )}
          </div>
          <div className="flex-1 md:hidden" />

          {/* Actions */}
          <div className="flex items-center gap-1 pl-2 md:border-l md:border-border">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Notifications (1 unread)"
              className="relative grid place-items-center w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
              </span>
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Account menu" className="ml-1 rounded-full">
                  <Avatar className="w-8 h-8 ring-1 ring-border">
                    <AvatarFallback className="bg-primary/10 text-primary text-[11px] font-medium">{initials}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium capitalize">{user?.username}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="gap-2">
                  <Link to="/settings">
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-destructive focus:text-destructive" onClick={() => setShowLogoutModal(true)}>
                  <LogOut className="w-4 h-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <LogoutModal open={showLogoutModal} onOpenChange={setShowLogoutModal} />
    </>
  );
};
