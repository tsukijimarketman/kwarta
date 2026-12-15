import { describe, expect, it } from 'vitest';
import { CreateTransactionRequest } from '@/types';
import { createTransaction, getTransactions } from './transactionService';
import { getAccounts } from './accountService';

const validRequest: CreateTransactionRequest = {
  type: 'expense',
  amount: 25,
  currency: 'USD',
  categoryId: '3',
  accountId: '1', // Main Checking, 12,450.00
  description: '  Lunch  ',
  date: '2024-01-16T00:00:00Z',
};

describe('createTransaction', () => {
  it('rejects a zero amount', async () => {
    await expect(createTransaction({ ...validRequest, amount: 0 })).rejects.toThrow('Amount must be greater than zero.');
  });

  it('rejects a missing description', async () => {
    await expect(createTransaction({ ...validRequest, description: '   ' })).rejects.toThrow('Add a description.');
  });

  it('rejects spending more than a debit account holds', async () => {
    await expect(createTransaction({ ...validRequest, amount: 1_000_000 })).rejects.toThrow('Not enough balance in Main Checking.');
  });

  it('saves the transaction, trims the description and lowers the balance', async () => {
    const before = (await getAccounts()).find((a) => a.id === '1')!.balance;

    const saved = await createTransaction(validRequest);

    expect(saved.description).toBe('Lunch');
    expect((await getTransactions()).some((t) => t.id === saved.id)).toBe(true);
    expect((await getAccounts()).find((a) => a.id === '1')!.balance).toBe(before - 25);
  });
});
