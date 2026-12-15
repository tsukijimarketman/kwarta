import { Account } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { CreditCard, Wallet, PiggyBank, Plane } from 'lucide-react';

interface AccountCardProps {
  account: Account;
  share?: number;
  onClick?: () => void;
}

const iconMap = {
  'credit-card': CreditCard,
  wallet: Wallet,
  'piggy-bank': PiggyBank,
  plane: Plane,
};

/** An account as a piece of card stock: colored spine, embossed-feel balance, card-number footer. */
export const AccountCard = ({ account, share, onClick }: AccountCardProps) => {
  const Icon = iconMap[account.icon as keyof typeof iconMap] || Wallet;
  const [whole, cents] = formatCurrency(account.balance, account.currency).split('.');
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cn(
        'glass-card-hover group relative w-full overflow-hidden rounded-3xl p-6 text-left',
        account.status === 'inactive' && 'opacity-60'
      )}
    >
      {/* Spine + soft wash in the account's own color. */}
      <span aria-hidden="true" className="absolute left-0 top-6 bottom-6 w-[3px] rounded-r-full" style={{ backgroundColor: account.color }} />
      <span
        aria-hidden="true"
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-[0.12] transition-opacity duration-700 group-hover:opacity-25"
        style={{ backgroundColor: account.color }}
      />

      <div className="relative flex items-start justify-between">
        <span
          className="grid place-items-center w-10 h-10 rounded-xl ring-1 ring-inset"
          style={{ backgroundColor: `${account.color}1f`, color: account.color, ['--tw-ring-color' as string]: `${account.color}33` }}
        >
          <Icon className="w-[18px] h-[18px] [:root:not(.dark)_&]:brightness-[0.7]" strokeWidth={1.75} />
        </span>
        <span className="eyebrow text-[10px]">{account.type}</span>
      </div>

      <p className="relative mt-8 text-sm text-muted-foreground">{account.name}</p>
      <p className="relative mt-1 font-display text-[2.5rem] leading-none tracking-[-0.02em] text-foreground">
        {whole}
        <span className="text-[0.5em] text-muted-foreground/70 align-top">.{cents}</span>
      </p>

      <div className="relative mt-6 flex items-center justify-between border-t border-dashed border-border pt-4">
        <span className="figure text-xs text-muted-foreground tracking-[0.12em]">•••• {account.id.padStart(4, '0')}</span>
        <span className="flex items-center gap-2">
          {share != null && <span className="figure text-[11px] text-muted-foreground">{share}%</span>}
          <span className="figure text-[11px] rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">{account.currency}</span>
        </span>
      </div>
    </Tag>
  );
};
