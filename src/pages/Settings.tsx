import { useTheme } from 'next-themes';
import { useAuth } from '@/contexts/AuthContext';
import { Currency } from '@/types';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataCard, ListRow, PageHeader } from '@/components/common';
import { cn } from '@/utils/cn';

// The previews show the themes themselves, so they use the theme colors literally.
const THEME_OPTIONS = [
  { value: 'dark', label: 'Ink', note: 'Warm black, ivory type', bg: '#0f0e0c', fg: '#efe9dd', accent: '#4fbf8b' },
  { value: 'light', label: 'Paper', note: 'Ivory ledger, green ink', bg: '#f8f5ef', fg: '#1c1916', accent: '#1f6b4c' },
];
const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP', 'PHP', 'JPY'];
const DATE_FORMATS = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'];
const NOTIFICATIONS = [
  { label: 'Budget alerts', description: 'When a budget nears its limit', defaultOn: true },
  { label: 'Recurring reminders', description: 'Before a scheduled transaction runs', defaultOn: true },
  { label: 'Weekly summary', description: 'An email recap of your week', defaultOn: false },
];

// Preferences aren't saved yet: they'll go to PATCH /api/users/me once the API exists.
const Settings = () => {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="space-y-6 lg:space-y-8 max-w-3xl">
      <PageHeader eyebrow="Preferences" title="Settings" description="Your profile, how Kwarta looks, and what it tells you about." />

      <DataCard title="Appearance">
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-4">
          {THEME_OPTIONS.map((option) => {
            const isSelected = resolvedTheme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'rounded-2xl border p-3 text-left transition-all duration-300',
                  isSelected ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-foreground/30'
                )}
              >
                <span className="block rounded-xl p-3 h-24 overflow-hidden" style={{ backgroundColor: option.bg }}>
                  <span className="block font-display text-2xl leading-none" style={{ color: option.fg }}>
                    $60,300
                  </span>
                  <span className="block mt-3 h-1.5 w-2/3 rounded-full" style={{ backgroundColor: option.accent }} />
                  <span className="block mt-1.5 h-1.5 w-1/2 rounded-full opacity-30" style={{ backgroundColor: option.fg }} />
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-2 px-1">
                  <span className="text-sm font-medium text-foreground">{option.label}</span>
                  <span className="text-xs text-muted-foreground truncate">{option.note}</span>
                </span>
              </button>
            );
          })}
        </div>
      </DataCard>

      <DataCard title="Profile">
        <ul className="divide-y divide-border/60">
          <ListRow title="Username" subtitle={user?.username} trailing={<Button variant="outline" size="sm" className="rounded-full">Edit</Button>} />
          <ListRow title="Email" subtitle={user?.email} trailing={<Button variant="outline" size="sm" className="rounded-full">Change</Button>} />
        </ul>
      </DataCard>

      <DataCard title="Preferences">
        <ul className="divide-y divide-border/60">
          <ListRow
            title="Base currency"
            subtitle="Used for totals and reports"
            trailing={
              <Select defaultValue="USD">
                <SelectTrigger aria-label="Base currency" className="w-[110px]">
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
            }
          />
          <ListRow
            title="Date format"
            subtitle="How dates are shown"
            trailing={
              <Select defaultValue="MM/DD/YYYY">
                <SelectTrigger aria-label="Date format" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATE_FORMATS.map((dateFormat) => (
                    <SelectItem key={dateFormat} value={dateFormat}>
                      {dateFormat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </ul>
      </DataCard>

      <DataCard title="Notifications">
        <ul className="divide-y divide-border/60">
          {NOTIFICATIONS.map((notification) => (
            <ListRow
              key={notification.label}
              title={notification.label}
              subtitle={notification.description}
              trailing={<Switch defaultChecked={notification.defaultOn} aria-label={notification.label} />}
            />
          ))}
        </ul>
      </DataCard>
    </div>
  );
};

export default Settings;
