// Data models shared by the UI and the (upcoming) Node/Express + MongoDB API.
// Keep property names identical to the API JSON so services can return responses as-is.

export type Currency = 'USD' | 'EUR' | 'GBP' | 'PHP' | 'JPY';

export type AccountType = 'debit' | 'wallet' | 'savings' | 'credit';
export type AccountStatus = 'active' | 'inactive';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: Currency;
  balance: number;
  status: AccountStatus;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  categoryId: string;
  accountId: string;
  description: string;
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export type CategoryType = 'income' | 'expense' | 'both';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  currency: Currency;
  spent: number;
  period: 'monthly' | 'weekly' | 'yearly' | 'custom';
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'custom';

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  categoryId: string;
  accountId: string;
  description: string;
  frequency: RecurrenceFrequency;
  customDays?: number[]; // For custom rules like [8, 23]
  startDate: string;
  endDate?: string;
  isActive: boolean;
  nextOccurrence: string;
  createdAt: string;
  updatedAt: string;
}

export interface CurrencyRate {
  from: Currency;
  to: Currency;
  rate: number;
  lastUpdated: string;
}

export interface DashboardStats {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  currency: Currency;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  color: string;
}

// ── Requests and API responses ────────────────────────────────────────────────
// These mirror what the Node/Express API will send and receive (JSON, ISO dates, `id` strings).

export interface CreateTransactionRequest {
  type: TransactionType;
  amount: number;
  currency: Currency;
  categoryId: string;
  accountId: string;
  description: string;
  notes?: string;
  date: string;
}

export interface DashboardSummary {
  stats: DashboardStats;
  /** Month-over-month change, in percent. */
  trends: { balance: number; income: number; expenses: number };
  balanceHistory: ChartDataPoint[];
  monthlyTrend: ChartDataPoint[];
  categoryBreakdown: CategoryBreakdown[];
}

export type StatisticsPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface IncomeExpensePoint {
  period: string;
  income: number;
  expenses: number;
}

export interface StatisticsReport {
  incomeVsExpenses: IncomeExpensePoint[];
  expenseTrend: ChartDataPoint[];
  categoryBreakdown: CategoryBreakdown[];
}

export interface User {
  username: string;
  email: string;
}
