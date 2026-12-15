import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Account, Category, Transaction } from '@/types';
import { DataCard, ListRow, Money, CategoryIcon } from '@/components/common';
import { dayLabel, getSignedAmount, groupByDay } from '@/utils/ledger';

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  className?: string;
}

/** Latest activity, grouped by day like a bank statement. */
export const RecentTransactions = ({ transactions, categories, accounts, className }: RecentTransactionsProps) => {
  const groups = groupByDay(transactions);

  return (
    <DataCard
      title="Recent activity"
      className={className}
      action={
        <Link
          to="/transactions"
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors rounded"
        >
          Full ledger
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
        </Link>
      }
    >
      {groups.map((group) => (
        <div key={group.day}>
          <div className="flex items-center justify-between pt-3 pb-2 border-b border-border/70">
            <span className="eyebrow text-[10px]">{dayLabel(group.day)}</span>
            <Money amount={group.net} signed className="text-[11px] text-muted-foreground" />
          </div>
          <ul>
            {group.items.map((transaction) => {
              const category = categories.find((c) => c.id === transaction.categoryId);
              const account = accounts.find((a) => a.id === transaction.accountId);
              return (
                <ListRow
                  key={transaction.id}
                  className="-mx-2 px-2 rounded-xl hover:bg-accent/60 transition-colors"
                  leading={<CategoryIcon icon={category?.icon} color={category?.color} />}
                  title={transaction.description}
                  subtitle={`${category?.name ?? 'Uncategorized'}${account ? ` · ${account.name}` : ''}`}
                  trailing={<Money amount={getSignedAmount(transaction)} currency={transaction.currency} signed className="text-[15px]" />}
                />
              );
            })}
          </ul>
        </div>
      ))}
    </DataCard>
  );
};
