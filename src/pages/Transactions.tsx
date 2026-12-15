import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Account, Category, CreateTransactionRequest, Transaction } from '@/types';
import { createTransaction, getTransactions } from '@/services/transactionService';
import { getAccounts } from '@/services/accountService';
import { getCategories } from '@/services/categoryService';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ErrorState, FilterTabs, LoadingState, Money, PageHeader, StatTile } from '@/components/common';
import { TransactionList } from '@/components/transactions/TransactionList';
import { AddTransactionModal } from '@/components/transactions/AddTransactionModal';

type TypeFilter = 'all' | 'income' | 'expense';

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'In' },
  { value: 'expense', label: 'Out' },
];

const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    async function loadTransactions() {
      try {
        const [loadedTransactions, loadedAccounts, loadedCategories] = await Promise.all([
          getTransactions(),
          getAccounts(),
          getCategories(),
        ]);
        setAccounts(loadedAccounts);
        setCategories(loadedCategories);
        setTransactions(loadedTransactions);
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadTransactions();
  }, []);

  async function handleCreateTransaction(request: CreateTransactionRequest) {
    try {
      const saved = await createTransaction(request);
      setTransactions((current) => [saved, ...(current ?? [])]);
      setAccounts(await getAccounts()); // balances changed
      toast({ title: 'Transaction saved', description: saved.description });
      setIsAddModalOpen(false);
    } catch (error) {
      toast({ title: 'Could not save transaction', description: (error as Error).message, variant: 'destructive' });
    }
  }

  function handleClearFilters() {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  }

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!transactions) return <LoadingState />;

  const visibleTransactions = transactions.filter(
    (t) =>
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (typeFilter === 'all' || t.type === typeFilter) &&
      (categoryFilter === 'all' || t.categoryId === categoryFilter)
  );
  const totalIn = visibleTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalOut = visibleTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Transactions"
        description="Every entry in your ledger, newest first."
        action={{ label: 'Add transaction', onClick: () => setIsAddModalOpen(true), icon: Plus }}
      />

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Search transactions"
            placeholder="Search the ledger…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 rounded-full bg-card"
          />
        </div>
        <div className="flex gap-3">
          <FilterTabs<TypeFilter> options={TYPE_OPTIONS} value={typeFilter} onChange={setTypeFilter} />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger aria-label="Category" className="w-full md:w-[180px] h-11 rounded-full bg-card">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <StatTile label="Entries" value={visibleTransactions.length} />
        <StatTile label="Money in" value={<Money amount={totalIn} signed />} />
        <StatTile label="Money out" value={<Money amount={-totalOut} />} />
      </div>

      <TransactionList
        transactions={visibleTransactions}
        categories={categories}
        accounts={accounts}
        onClearFilters={handleClearFilters}
      />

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

export default Transactions;
