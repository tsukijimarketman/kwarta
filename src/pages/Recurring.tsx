import { useEffect, useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { Account, Category, RecurringTransaction } from '@/types';
import { getRecurringTransactions } from '@/services/recurringService';
import { getAccounts } from '@/services/accountService';
import { getCategories } from '@/services/categoryService';
import { formatDate } from '@/utils/formatters';
import { getSignedAmount } from '@/utils/ledger';
import { CategoryIcon, DataCard, EmptyState, ErrorState, ListRow, LoadingState, Money, PageHeader, StatTile } from '@/components/common';

const FREQUENCY_LABELS: Record<RecurringTransaction['frequency'], string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  biweekly: 'Every 2 weeks',
  monthly: 'Monthly',
  custom: 'Custom',
};

const Recurring = () => {
  const [items, setItems] = useState<RecurringTransaction[] | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadRecurring() {
      try {
        const [loadedItems, loadedAccounts, loadedCategories] = await Promise.all([
          getRecurringTransactions(),
          getAccounts(),
          getCategories(),
        ]);
        setAccounts(loadedAccounts);
        setCategories(loadedCategories);
        setItems(loadedItems);
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadRecurring();
  }, []);

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!items) return <LoadingState />;

  const activeItems = items.filter((item) => item.isActive);
  const monthlyIn = activeItems.filter((i) => i.type === 'income').reduce((sum, i) => sum + i.amount, 0);
  const monthlyOut = activeItems.filter((i) => i.type === 'expense').reduce((sum, i) => sum + i.amount, 0);
  const upcoming = [...items].sort((a, b) => a.nextOccurrence.localeCompare(b.nextOccurrence));

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Scheduled"
        title="Recurring"
        description="Bills, subscriptions and income that repeat on a schedule."
        action={{ label: 'Add recurring', onClick: () => undefined, icon: Plus }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
        <StatTile label="Comes in monthly" value={<Money amount={monthlyIn} signed />} />
        <StatTile label="Goes out monthly" value={<Money amount={-monthlyOut} />} />
        <StatTile label="Active rules" value={activeItems.length} note={`${items.length - activeItems.length} paused`} />
      </div>

      <DataCard title="Upcoming" eyebrow="Next occurrence">
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Nothing scheduled" description="Add a bill or salary that repeats and it will show up here." />
        ) : (
          <ul className="divide-y divide-border/60">
            {upcoming.map((item) => {
              const category = categories.find((c) => c.id === item.categoryId);
              const account = accounts.find((a) => a.id === item.accountId);
              return (
                <ListRow
                  key={item.id}
                  className="py-4"
                  leading={<CategoryIcon icon={category?.icon} color={category?.color} />}
                  title={item.description}
                  subtitle={`${FREQUENCY_LABELS[item.frequency]} · ${category?.name ?? 'Uncategorized'}${account ? ` · ${account.name}` : ''}`}
                  trailing={
                    <>
                      <span className="hidden sm:block text-right">
                        <span className="block eyebrow text-[10px]">Next</span>
                        <span className="figure text-xs text-foreground">{formatDate(item.nextOccurrence)}</span>
                      </span>
                      <Money amount={getSignedAmount(item)} currency={item.currency} signed className="text-[15px] w-28 text-right" />
                    </>
                  }
                />
              );
            })}
          </ul>
        )}
      </DataCard>
    </div>
  );
};

export default Recurring;
