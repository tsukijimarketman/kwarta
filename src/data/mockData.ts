// Mock data for local development. ONLY services/ may import this file —
// when the API is ready, each service swaps its mock body for an apiRequest() call.
import {
  Account,
  Transaction,
  Category,
  Budget,
  DashboardStats,
  ChartDataPoint,
  CategoryBreakdown,
  RecurringTransaction,
  IncomeExpensePoint,
  StatisticsPeriod,
} from '@/types';

export const mockAccounts: Account[] = [
  {
    id: '1',
    name: 'Main Checking',
    type: 'debit',
    currency: 'USD',
    balance: 12450.00,
    status: 'active',
    color: '#3fa37a',
    icon: 'credit-card',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: '2',
    name: 'Savings Account',
    type: 'savings',
    currency: 'USD',
    balance: 45000.00,
    status: 'active',
    color: '#4f9fb8',
    icon: 'piggy-bank',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: '3',
    name: 'Cash Wallet',
    type: 'wallet',
    currency: 'USD',
    balance: 350.00,
    status: 'active',
    color: '#7d84d4',
    icon: 'wallet',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: '4',
    name: 'Travel Fund',
    type: 'savings',
    currency: 'EUR',
    balance: 2500.00,
    status: 'active',
    color: '#d4a043',
    icon: 'plane',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
];

export const mockCategories: Category[] = [
  { id: '1', name: 'Salary', type: 'income', color: '#3fa37a', icon: 'briefcase', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '2', name: 'Freelance', type: 'income', color: '#4f9fb8', icon: 'laptop', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '3', name: 'Food & Dining', type: 'expense', color: '#d4a043', icon: 'utensils', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '4', name: 'Transportation', type: 'expense', color: '#7d84d4', icon: 'car', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '5', name: 'Shopping', type: 'expense', color: '#c8739a', icon: 'shopping-bag', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '6', name: 'Entertainment', type: 'expense', color: '#9d7bcf', icon: 'film', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '7', name: 'Bills & Utilities', type: 'expense', color: '#8b9099', icon: 'file-text', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '8', name: 'Healthcare', type: 'expense', color: '#4cae9e', icon: 'heart-pulse', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

export const mockTransactions: Transaction[] = [
  { id: '1', type: 'income', amount: 5500.00, currency: 'USD', categoryId: '1', accountId: '1', description: 'Monthly Salary', date: '2024-01-15T00:00:00Z', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
  { id: '2', type: 'expense', amount: 85.50, currency: 'USD', categoryId: '3', accountId: '1', description: 'Grocery Shopping', date: '2024-01-14T00:00:00Z', createdAt: '2024-01-14T00:00:00Z', updatedAt: '2024-01-14T00:00:00Z' },
  { id: '3', type: 'expense', amount: 45.00, currency: 'USD', categoryId: '4', accountId: '1', description: 'Gas Station', date: '2024-01-13T00:00:00Z', createdAt: '2024-01-13T00:00:00Z', updatedAt: '2024-01-13T00:00:00Z' },
  { id: '4', type: 'expense', amount: 120.00, currency: 'USD', categoryId: '5', accountId: '1', description: 'Amazon Purchase', date: '2024-01-12T00:00:00Z', createdAt: '2024-01-12T00:00:00Z', updatedAt: '2024-01-12T00:00:00Z' },
  { id: '5', type: 'income', amount: 850.00, currency: 'USD', categoryId: '2', accountId: '1', description: 'Freelance Project', date: '2024-01-11T00:00:00Z', createdAt: '2024-01-11T00:00:00Z', updatedAt: '2024-01-11T00:00:00Z' },
  { id: '6', type: 'expense', amount: 35.00, currency: 'USD', categoryId: '6', accountId: '3', description: 'Movie Tickets', date: '2024-01-10T00:00:00Z', createdAt: '2024-01-10T00:00:00Z', updatedAt: '2024-01-10T00:00:00Z' },
  { id: '7', type: 'expense', amount: 150.00, currency: 'USD', categoryId: '7', accountId: '1', description: 'Electricity Bill', date: '2024-01-09T00:00:00Z', createdAt: '2024-01-09T00:00:00Z', updatedAt: '2024-01-09T00:00:00Z' },
  { id: '8', type: 'expense', amount: 65.00, currency: 'USD', categoryId: '8', accountId: '1', description: 'Pharmacy', date: '2024-01-08T00:00:00Z', createdAt: '2024-01-08T00:00:00Z', updatedAt: '2024-01-08T00:00:00Z' },
];

export const mockBudgets: Budget[] = [
  { id: '1', categoryId: '3', amount: 500, currency: 'USD', spent: 385, period: 'monthly', startDate: '2024-01-01T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
  { id: '2', categoryId: '4', amount: 200, currency: 'USD', spent: 145, period: 'monthly', startDate: '2024-01-01T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
  { id: '3', categoryId: '5', amount: 300, currency: 'USD', spent: 320, period: 'monthly', startDate: '2024-01-01T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
  { id: '4', categoryId: '6', amount: 150, currency: 'USD', spent: 85, period: 'monthly', startDate: '2024-01-01T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
];

export const mockDashboardStats: DashboardStats = {
  totalBalance: 60300.00,
  monthlyIncome: 6350.00,
  monthlyExpenses: 2180.50,
  savingsRate: 65.7,
  currency: 'USD',
};

export const mockBalanceHistory: ChartDataPoint[] = [
  { date: '2024-01-01', value: 55000 },
  { date: '2024-01-05', value: 54200 },
  { date: '2024-01-10', value: 56800 },
  { date: '2024-01-15', value: 60300 },
  { date: '2024-01-20', value: 59100 },
  { date: '2024-01-25', value: 61500 },
  { date: '2024-01-30', value: 62800 },
];

export const mockMonthlyTrend: ChartDataPoint[] = [
  { date: 'Aug', value: 2450 },
  { date: 'Sep', value: 2100 },
  { date: 'Oct', value: 2800 },
  { date: 'Nov', value: 2350 },
  { date: 'Dec', value: 3100 },
  { date: 'Jan', value: 2180 },
];

export const mockCategoryBreakdown: CategoryBreakdown[] = [
  { categoryId: '3', categoryName: 'Food & Dining', amount: 520, percentage: 28, color: '#d4a043' },
  { categoryId: '5', categoryName: 'Shopping', amount: 380, percentage: 21, color: '#c8739a' },
  { categoryId: '4', categoryName: 'Transportation', amount: 290, percentage: 16, color: '#7d84d4' },
  { categoryId: '7', categoryName: 'Bills & Utilities', amount: 450, percentage: 25, color: '#8b9099' },
  { categoryId: '6', categoryName: 'Entertainment', amount: 180, percentage: 10, color: '#9d7bcf' },
];

export const mockTrends = { balance: 12.5, income: 8.2, expenses: 3.4 };

export const mockRecurring: RecurringTransaction[] = [
  { id: '1', type: 'expense', amount: 15.99, currency: 'USD', categoryId: '6', accountId: '1', description: 'Netflix Subscription', frequency: 'monthly', startDate: '2024-01-01T00:00:00Z', isActive: true, nextOccurrence: '2024-02-01T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '2', type: 'expense', amount: 150.0, currency: 'USD', categoryId: '7', accountId: '1', description: 'Internet Bill', frequency: 'monthly', startDate: '2024-01-05T00:00:00Z', isActive: true, nextOccurrence: '2024-02-05T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '3', type: 'income', amount: 5500.0, currency: 'USD', categoryId: '1', accountId: '1', description: 'Monthly Salary', frequency: 'monthly', startDate: '2024-01-15T00:00:00Z', isActive: true, nextOccurrence: '2024-02-15T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: '4', type: 'expense', amount: 9.99, currency: 'USD', categoryId: '6', accountId: '1', description: 'Spotify Premium', frequency: 'monthly', startDate: '2024-01-20T00:00:00Z', isActive: true, nextOccurrence: '2024-02-20T00:00:00Z', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

export const mockIncomeVsExpenses: Record<StatisticsPeriod, IncomeExpensePoint[]> = {
  weekly: [
    { period: 'Week 1', income: 1500, expenses: 620 },
    { period: 'Week 2', income: 1600, expenses: 540 },
    { period: 'Week 3', income: 1450, expenses: 580 },
    { period: 'Week 4', income: 1800, expenses: 640 },
  ],
  monthly: [
    { period: 'Aug', income: 6200, expenses: 2450 },
    { period: 'Sep', income: 5800, expenses: 2100 },
    { period: 'Oct', income: 6500, expenses: 2800 },
    { period: 'Nov', income: 6100, expenses: 2350 },
    { period: 'Dec', income: 7200, expenses: 3100 },
    { period: 'Jan', income: 6350, expenses: 2180 },
  ],
  quarterly: [
    { period: 'Q1 2024', income: 18500, expenses: 7200 },
    { period: 'Q2 2024', income: 19200, expenses: 7800 },
    { period: 'Q3 2024', income: 18900, expenses: 7350 },
    { period: 'Q4 2024', income: 19850, expenses: 8280 },
  ],
  yearly: [
    { period: '2021', income: 68000, expenses: 42000 },
    { period: '2022', income: 72000, expenses: 45000 },
    { period: '2023', income: 78000, expenses: 48000 },
    { period: '2024', income: 76450, expenses: 30630 },
  ],
};

export const mockExpenseTrend: Record<StatisticsPeriod, ChartDataPoint[]> = {
  weekly: [
    { date: 'Mon', value: 120 },
    { date: 'Tue', value: 85 },
    { date: 'Wed', value: 150 },
    { date: 'Thu', value: 95 },
    { date: 'Fri', value: 180 },
    { date: 'Sat', value: 220 },
    { date: 'Sun', value: 75 },
  ],
  monthly: mockMonthlyTrend,
  quarterly: [
    { date: 'Q1', value: 7200 },
    { date: 'Q2', value: 7800 },
    { date: 'Q3', value: 7350 },
    { date: 'Q4', value: 8280 },
  ],
  yearly: [
    { date: '2021', value: 42000 },
    { date: '2022', value: 45000 },
    { date: '2023', value: 48000 },
    { date: '2024', value: 30630 },
  ],
};

/** Demo sign-in. Replaced by POST /api/auth/login once the API exists. */
export const mockDemoUser = { username: 'admin', password: 'admin' };
