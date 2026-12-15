import { Account } from '@/types';
import { mockAccounts } from '@/data/mockData';

// In-memory store while there is no API. transactionService updates balances here.
export const accountStore: Account[] = mockAccounts.map((account) => ({ ...account }));

// API later: GET /api/accounts
export async function getAccounts(): Promise<Account[]> {
  return [...accountStore];
}
