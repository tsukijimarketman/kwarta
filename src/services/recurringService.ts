import { RecurringTransaction } from '@/types';
import { mockRecurring } from '@/data/mockData';

// API later: GET /api/recurring
export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  return mockRecurring.map((item) => ({ ...item }));
}
