import { useEffect, useState } from 'react';
import { Budget, DashboardSummary } from '@/types';
import { getDashboardSummary } from '@/services/reportService';
import { getBudgets } from '@/services/budgetService';
import { cn } from '@/utils/cn';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Header } from './Header';

interface AppLayoutProps {
  children: React.ReactNode;
}

/** The signed-in shell. It stays mounted while pages change, so it loads the ticker data once. */
export const AppLayout = ({ children }: AppLayoutProps) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useEffect(() => {
    async function loadTickerData() {
      try {
        const [loadedSummary, loadedBudgets] = await Promise.all([getDashboardSummary(), getBudgets()]);
        setSummary(loadedSummary);
        setBudgets(loadedBudgets);
      } catch (error) {
        // The ticker is decorative; the page itself reports real errors.
        console.error('Could not load ticker data', error);
      }
    }
    loadTickerData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-primary focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <div className={cn('transition-[padding] duration-500 ease-out-expo', sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64')}>
        <Header summary={summary} budgets={budgets} />
        <main id="main" className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-6 lg:pt-10 pb-28 lg:pb-14">
          {children}
        </main>
      </div>

      <MobileNav />
    </div>
  );
};
