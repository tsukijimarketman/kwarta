import { MoreHorizontal, SearchX } from 'lucide-react';
import { Account, Category, Transaction } from '@/types';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CategoryIcon, EmptyState, ListRow, Money } from '@/components/common';
import { dayLabel, getSignedAmount, groupByDay } from '@/utils/ledger';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  onClearFilters: () => void;
}

/** The full ledger: day headers with each day's net, one row per entry. */
export const TransactionList = ({ transactions, categories, accounts, onClearFilters }: TransactionListProps) => {
  const groups = groupByDay(transactions);

  return (
    <section aria-label="Transactions" className="glass-card rounded-3xl overflow-hidden animate-fade-in-up">
      {groups.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Nothing in the ledger matches"
          description="Try a different search, or clear the filters to see every entry."
          action={{ label: 'Clear filters', onClick: onClearFilters }}
        />
      ) : (
        groups.map((group) => (
          <div key={group.day}>
            <div className="sticky top-16 z-10 flex items-center justify-between px-4 sm:px-6 py-2.5 bg-muted/60 backdrop-blur border-b border-border">
              <span className="eyebrow text-[10px] text-foreground/80">{dayLabel(group.day)}</span>
              <span className="text-[11px] text-muted-foreground">
                Day <Money amount={group.net} signed className="text-muted-foreground" />
              </span>
            </div>
            <ul className="divide-y divide-border/60">
              {group.items.map((transaction) => {
                const category = categories.find((c) => c.id === transaction.categoryId);
                const account = accounts.find((a) => a.id === transaction.accountId);
                return (
                  <ListRow
                    key={transaction.id}
                    className="px-4 sm:px-6 py-4 hover:bg-accent/50 transition-colors"
                    leading={<CategoryIcon icon={category?.icon} color={category?.color} />}
                    title={transaction.description}
                    subtitle={`${category?.name ?? 'Uncategorized'}${account ? ` · ${account.name}` : ''}`}
                    trailing={
                      <>
                        <Money amount={getSignedAmount(transaction)} currency={transaction.currency} signed className="text-[15px]" />
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Actions for ${transaction.description}`}
                              className="h-8 w-8 rounded-full text-muted-foreground sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-expense focus:text-expense">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </>
                    }
                  />
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
};
