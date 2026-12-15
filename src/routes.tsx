// Every signed-in page, in one list. App.tsx builds the routes from it and the
// sidebar, mobile bar and mobile menu build their links from it.
// To add a page: create it in pages/, then add one line here.
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  RefreshCw,
  Settings as SettingsIcon,
  Tags,
  Target,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Dashboard from '@/pages/Dashboard';
import Accounts from '@/pages/Accounts';
import Transactions from '@/pages/Transactions';
import Budgets from '@/pages/Budgets';
import Statistics from '@/pages/Statistics';
import Recurring from '@/pages/Recurring';
import Categories from '@/pages/Categories';
import Settings from '@/pages/Settings';

export interface AppRoute {
  path: string;
  label: string;
  /** Label under the icon in the mobile bottom bar. */
  shortLabel: string;
  icon: LucideIcon;
  page: () => JSX.Element;
  /** 'main' = sidebar list, 'footer' = sidebar bottom (Settings). */
  section: 'main' | 'footer';
  /** Shown in the mobile bottom bar (max 5). Everything is in the mobile menu. */
  inMobileBar?: boolean;
}

export const appRoutes: AppRoute[] = [
  { path: '/', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, page: Dashboard, section: 'main', inMobileBar: true },
  { path: '/accounts', label: 'Accounts', shortLabel: 'Accounts', icon: Wallet, page: Accounts, section: 'main', inMobileBar: true },
  { path: '/transactions', label: 'Transactions', shortLabel: 'Ledger', icon: ArrowLeftRight, page: Transactions, section: 'main', inMobileBar: true },
  { path: '/budgets', label: 'Budgets', shortLabel: 'Budgets', icon: Target, page: Budgets, section: 'main', inMobileBar: true },
  { path: '/statistics', label: 'Statistics', shortLabel: 'Stats', icon: BarChart3, page: Statistics, section: 'main', inMobileBar: true },
  { path: '/recurring', label: 'Recurring', shortLabel: 'Recurring', icon: RefreshCw, page: Recurring, section: 'main' },
  { path: '/categories', label: 'Categories', shortLabel: 'Categories', icon: Tags, page: Categories, section: 'main' },
  { path: '/settings', label: 'Settings', shortLabel: 'Settings', icon: SettingsIcon, page: Settings, section: 'footer' },
];
