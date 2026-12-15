import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight, CalendarIcon } from 'lucide-react';
import { Account, Category, CreateTransactionRequest, Currency, TransactionType } from '@/types';
import { FormField, FormModal } from '@/components/common';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/utils/cn';

interface AddTransactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Account[];
  categories: Category[];
  /** The page saves it (via transactionService) and closes the modal on success. */
  onSubmit: (request: CreateTransactionRequest) => Promise<void>;
}

const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP', 'PHP', 'JPY'];

const emptyForm = {
  type: 'expense' as TransactionType,
  amount: '',
  currency: 'USD' as Currency,
  categoryId: '',
  accountId: '',
  description: '',
  notes: '',
  date: new Date() as Date | undefined,
};

export const AddTransactionModal = ({ open, onOpenChange, accounts, categories, onSubmit }: AddTransactionModalProps) => {
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  // Start from a clean form every time the modal opens.
  useEffect(() => {
    if (open) setForm({ ...emptyForm, date: new Date() });
  }, [open]);

  const categoryOptions = categories.filter((c) => c.isActive && (c.type === form.type || c.type === 'both'));
  const activeAccounts = accounts.filter((a) => a.status === 'active');

  async function handleSubmit() {
    setIsSaving(true);
    await onSubmit({
      type: form.type,
      amount: Number(form.amount),
      currency: form.currency,
      categoryId: form.categoryId,
      accountId: form.accountId,
      description: form.description,
      notes: form.notes,
      date: (form.date ?? new Date()).toISOString(),
    });
    setIsSaving(false);
  }

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Add transaction"
      description="Record money coming in or going out."
      onSubmit={handleSubmit}
      submitLabel="Save transaction"
      isLoading={isSaving}
      size="lg"
    >
      <div className="space-y-5">
        {/* Type */}
        <div role="radiogroup" aria-label="Transaction type" className="grid grid-cols-2 gap-1 p-1 rounded-full border border-border bg-muted/40">
          {(['income', 'expense'] as const).map((type) => {
            const isSelected = form.type === type;
            const Icon = type === 'income' ? ArrowDownLeft : ArrowUpRight;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setForm((f) => ({ ...f, type, categoryId: '' }))}
                className={cn(
                  'flex items-center justify-center gap-2 h-10 rounded-full text-sm font-medium transition-colors duration-300',
                  isSelected ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="w-4 h-4" />
                {type === 'income' ? 'Money in' : 'Money out'}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <FormField label="Amount" htmlFor="amount" required className="col-span-2">
            <Input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="figure text-lg h-11"
            />
          </FormField>
          <FormField label="Currency" htmlFor="currency">
            <Select value={form.currency} onValueChange={(value) => setForm((f) => ({ ...f, currency: value as Currency }))}>
              <SelectTrigger id="currency" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((currency) => (
                  <SelectItem key={currency} value={currency}>
                    {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="Category" htmlFor="category" required>
            <Select value={form.categoryId} onValueChange={(value) => setForm((f) => ({ ...f, categoryId: value }))}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                      {category.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Account" htmlFor="account" required>
            <Select value={form.accountId} onValueChange={(value) => setForm((f) => ({ ...f, accountId: value }))}>
              <SelectTrigger id="account">
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {activeAccounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: account.color }} />
                      {account.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <FormField label="Description" htmlFor="description" required>
          <Input
            id="description"
            placeholder="e.g. Groceries at the market"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </FormField>

        <FormField label="Date" htmlFor="date">
          <Popover>
            <PopoverTrigger asChild>
              <Button id="date" variant="outline" className={cn('w-full justify-start text-left font-normal', !form.date && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {form.date ? format(form.date, 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={form.date}
                onSelect={(date) => setForm((f) => ({ ...f, date }))}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </FormField>

        <FormField label="Notes" htmlFor="notes" hint="Optional">
          <Textarea
            id="notes"
            placeholder="Anything worth remembering…"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={3}
          />
        </FormField>
      </div>
    </FormModal>
  );
};
