import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Account } from '@/types';
import { getAccounts } from '@/services/accountService';
import { formatCurrency } from '@/utils/formatters';
import { AccountCard } from '@/components/accounts/AccountCard';
import { ErrorState, LoadingState, PageHeader, RollingNumber } from '@/components/common';

const Accounts = () => {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadAccounts() {
      try {
        setAccounts(await getAccounts());
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadAccounts();
  }, []);

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!accounts) return <LoadingState />;

  // Note: balances in other currencies are added as-is until the API returns converted totals.
  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const activeCount = accounts.filter((a) => a.status === 'active').length;
  const currencyCount = new Set(accounts.map((a) => a.currency)).size;

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Accounts"
        description="Every place your money lives, in one ledger."
        action={{ label: 'Add account', onClick: () => undefined, icon: Plus }}
      />

      <section
        aria-labelledby="accounts-total"
        className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 animate-fade-in-up"
      >
        <div aria-hidden="true" className="absolute inset-0 ledger-rules opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <p id="accounts-total" className="eyebrow">Combined balance</p>
            <p className="mt-3 font-display text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-none tracking-[-0.02em] text-foreground">
              <RollingNumber value={formatCurrency(totalBalance, 'USD')} delay={150} />
            </p>
          </div>
          <dl className="flex gap-10">
            <div>
              <dt className="eyebrow">Active</dt>
              <dd className="figure text-2xl text-foreground mt-2">{activeCount}</dd>
            </div>
            <div>
              <dt className="eyebrow">Currencies</dt>
              <dd className="figure text-2xl text-foreground mt-2">{currencyCount}</dd>
            </div>
          </dl>
        </div>

        {/* Allocation strip: how the total splits across accounts. */}
        <div className="relative mt-8 flex h-2 gap-[2px] overflow-hidden rounded-full" role="img" aria-label="Balance split across accounts">
          {accounts.map((a, i) => (
            <span
              key={a.id}
              className="h-full animate-rule-draw origin-left"
              style={{ width: `${(a.balance / totalBalance) * 100}%`, backgroundColor: a.color, animationDelay: `${300 + i * 120}ms` }}
              title={`${a.name}: ${formatCurrency(a.balance, a.currency)}`}
            />
          ))}
        </div>
      </section>

      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {accounts.map((account, index) => (
          <li key={account.id} className="animate-fade-in-up" style={{ animationDelay: `${150 + index * 90}ms` }}>
            <AccountCard account={account} share={Math.round((account.balance / totalBalance) * 100)} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Accounts;
