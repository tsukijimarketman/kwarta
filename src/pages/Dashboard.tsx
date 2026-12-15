import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Account, Budget, Category, CreateTransactionRequest, DashboardSummary, Transaction } from '@/types';
import { getDashboardSummary } from '@/services/reportService';
import { createTransaction, getTransactions } from '@/services/transactionService';
import { getAccounts } from '@/services/accountService';
import { getCategories } from '@/services/categoryService';
import { getBudgets } from '@/services/budgetService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { ErrorState, LoadingState, PageHeader } from '@/components/common';
import { HeroBalance } from '@/components/dashboard/HeroBalance';
import { MonthLedger } from '@/components/dashboard/MonthLedger';
import { ExpenseChart } from '@/components/dashboard/ExpenseChart';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { BudgetPulse } from '@/components/dashboard/BudgetPulse';
import { AddTransactionModal } from '@/components/transactions/AddTransactionModal';

interface DashboardData {
  summary: DashboardSummary;
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  budgets: Budget[];
}

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [summary, transactions, accounts, categories, budgets] = await Promise.all([
          getDashboardSummary(),
          getTransactions(),
          getAccounts(),
          getCategories(),
          getBudgets(),
        ]);
        setData({ summary, transactions, accounts, categories, budgets });
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadDashboard();
  }, []);

  async function handleCreateTransaction(request: CreateTransactionRequest) {
    try {
      const saved = await createTransaction(request);
      const accounts = await getAccounts(); // balances changed
      setData((current) => current && { ...current, accounts, transactions: [saved, ...current.transactions] });
      toast({ title: 'Transaction saved', description: saved.description });
      setIsAddModalOpen(false);
    } catch (error) {
      toast({ title: 'Could not save transaction', description: (error as Error).message, variant: 'destructive' });
    }
  }

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!data) return <LoadingState />;

  const { summary, transactions, accounts, categories, budgets } = data;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = user ? user.username.charAt(0).toUpperCase() + user.username.slice(1) : '';

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title={`${greeting}${name ? `, ${name}` : ''}.`}
        description="Here’s where your money stands today."
        action={{ label: 'Add transaction', onClick: () => setIsAddModalOpen(true), icon: Plus }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        <HeroBalance
          className="lg:col-span-8 animate-fade-in-up"
          balance={summary.stats.totalBalance}
          currency={summary.stats.currency}
          history={summary.balanceHistory}
          accountCount={accounts.length}
          trend={summary.trends.balance}
        />
        <MonthLedger
          className="lg:col-span-4 animate-fade-in-up [animation-delay:120ms]"
          income={summary.stats.monthlyIncome}
          expenses={summary.stats.monthlyExpenses}
          savingsRate={summary.stats.savingsRate}
          currency={summary.stats.currency}
          incomeTrend={summary.trends.income}
          expenseTrend={summary.trends.expenses}
          history={summary.monthlyTrend}
        />

        <ExpenseChart className="lg:col-span-5 animate-fade-in-up [animation-delay:200ms]" data={summary.categoryBreakdown} />
        <RecentTransactions
          className="lg:col-span-7 animate-fade-in-up [animation-delay:280ms]"
          transactions={transactions.slice(0, 5)}
          categories={categories}
          accounts={accounts}
        />

        <BudgetPulse className="lg:col-span-12 animate-fade-in-up [animation-delay:360ms]" budgets={budgets} categories={categories} />
      </div>

      <AddTransactionModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        accounts={accounts}
        categories={categories}
        onSubmit={handleCreateTransaction}
      />
    </div>
  );
};

export default Dashboard;
