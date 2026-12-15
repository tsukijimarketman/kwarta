import { Budget } from '@/types';
import { mockBudgets } from '@/data/mockData';

// API later: GET /api/budgets
export async function getBudgets(): Promise<Budget[]> {
  return mockBudgets.map((budget) => ({ ...budget }));
}
