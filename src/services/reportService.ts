import { DashboardSummary, StatisticsPeriod, StatisticsReport } from '@/types';
import {
  mockBalanceHistory,
  mockCategoryBreakdown,
  mockDashboardStats,
  mockExpenseTrend,
  mockIncomeVsExpenses,
  mockMonthlyTrend,
  mockTrends,
} from '@/data/mockData';

// Reports are computed by the API (MongoDB aggregation); the UI only displays them.

// API later: GET /api/reports/dashboard
export async function getDashboardSummary(): Promise<DashboardSummary> {
  return {
    stats: { ...mockDashboardStats },
    trends: { ...mockTrends },
    balanceHistory: [...mockBalanceHistory],
    monthlyTrend: [...mockMonthlyTrend],
    categoryBreakdown: [...mockCategoryBreakdown],
  };
}

// API later: GET /api/reports/statistics?period=monthly
export async function getStatistics(period: StatisticsPeriod): Promise<StatisticsReport> {
  return {
    incomeVsExpenses: [...mockIncomeVsExpenses[period]],
    expenseTrend: [...mockExpenseTrend[period]],
    categoryBreakdown: [...mockCategoryBreakdown],
  };
}
