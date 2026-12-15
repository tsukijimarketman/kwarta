import { CreateTransactionRequest, Transaction } from '@/types';
import { mockTransactions } from '@/data/mockData';
import { accountStore } from './accountService';

const transactionStore: Transaction[] = mockTransactions.map((t) => ({ ...t }));

// API later: GET /api/transactions  (newest first)
export async function getTransactions(): Promise<Transaction[]> {
  return [...transactionStore].sort((a, b) => b.date.localeCompare(a.date));
}

// API later: POST /api/transactions
export async function createTransaction(request: CreateTransactionRequest): Promise<Transaction> {
  try {
    // 1. Validate the request
    if (!(request.amount > 0)) throw new Error('Amount must be greater than zero.');
    if (!request.accountId) throw new Error('Choose an account.');
    if (!request.categoryId) throw new Error('Choose a category.');
    if (!request.description.trim()) throw new Error('Add a description.');

    // 2. Check business conditions
    const account = accountStore.find((a) => a.id === request.accountId);
    if (!account) throw new Error('That account no longer exists.');
    if (account.status === 'inactive') {
      throw new Error(`${account.name} is inactive and can't receive transactions.`);
    }
    if (request.type === 'expense' && account.type !== 'credit' && account.balance < request.amount) {
      throw new Error(`Not enough balance in ${account.name}.`);
    }

    // 3. Process: build the new record and apply it to the account balance
    const now = new Date().toISOString();
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      type: request.type,
      amount: request.amount,
      currency: request.currency,
      categoryId: request.categoryId,
      accountId: request.accountId,
      description: request.description.trim(),
      notes: request.notes?.trim() || undefined,
      date: request.date,
      createdAt: now,
      updatedAt: now,
    };
    account.balance += request.type === 'income' ? request.amount : -request.amount;

    // 4. Save
    transactionStore.push(transaction);

    // 5. Return the result
    return transaction;
  } catch (error) {
    console.error('createTransaction failed', error);
    throw error;
  }
}
