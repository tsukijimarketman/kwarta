import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { ChartDataPoint, Currency } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { RollingNumber } from '@/components/common';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/utils/cn';

interface HeroBalanceProps {
  balance: number;
  currency: Currency;
  history: ChartDataPoint[];
  accountCount: number;
  trend: number;
  className?: string;
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

type Point = { date: string; label: string; value: number; delta: number };

const BalanceTooltip = ({ active, payload, currency }: TooltipProps<number, string> & { currency: Currency }) => {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as Point;
  const up = p.delta >= 0;

  return (
    <div className="rounded-xl border border-border bg-popover/95 backdrop-blur px-3.5 py-2.5 shadow-xl">
      <p className="eyebrow text-[10px] mb-1">{p.label}</p>
      <p className="figure text-base text-foreground">{formatCurrency(p.value, currency)}</p>
      {p.delta !== 0 && (
        <p className={cn('figure text-[11px] mt-0.5', up ? 'text-income' : 'text-expense')}>
          {up ? '▲' : '▼'} {formatCurrency(Math.abs(p.delta), currency)} vs prior
        </p>
      )}
    </div>
  );
};

/** The headline: net worth as an odometer, with its 30-day line drawn underneath. */
export const HeroBalance = ({ balance, currency, history, accountCount, trend, className }: HeroBalanceProps) => {
  const reduced = useReducedMotion();

  const data: Point[] = useMemo(
    () =>
      history.map((d, i) => ({
        date: d.date,
        label: shortDate(d.date),
        value: d.value,
        delta: i === 0 ? 0 : d.value - history[i - 1].value,
      })),
    [history]
  );

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  // Fit the axis to the data so a real 10% move looks like one (the old $0 baseline flattened it).
  const pad = (max - min) * 0.35 || max * 0.05;
  const change = values.length > 1 ? values[values.length - 1] - values[0] : 0;

  const [whole, cents] = formatCurrency(balance, currency).split('.');

  return (
    <section
      aria-labelledby="hero-balance-label"
      className={cn('glass-card relative overflow-hidden rounded-3xl flex flex-col', className)}
    >
      {/* Ledger paper ruling, fading out toward the chart. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 ledger-rules opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative px-6 pt-6 sm:px-8 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p id="hero-balance-label" className="eyebrow">
            Net worth · {accountCount} accounts
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-income/10 px-2.5 py-1 text-income ring-1 ring-inset ring-income/20">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="figure text-xs">{trend}% this month</span>
          </span>
        </div>

        <p className="mt-4 font-display text-foreground tracking-[-0.02em] text-[clamp(3.25rem,2rem+5vw,6rem)] leading-none">
          <RollingNumber value={whole} delay={150} />
          <span className="text-muted-foreground/70 text-[0.5em] align-top ml-1">
            .<RollingNumber value={cents ?? '00'} delay={400} />
          </span>
        </p>

        <p className="mt-3 text-sm text-muted-foreground">
          <span className={cn('figure', change >= 0 ? 'text-income' : 'text-expense')}>
            {change >= 0 ? '+' : '−'}
            {formatCurrency(Math.abs(change), currency)}
          </span>{' '}
          since {data[0]?.label ?? 'the start of the month'}
        </p>
      </div>

      <div className="relative mt-4 h-[200px] sm:h-[230px] flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 16, right: 24, left: 24, bottom: 8 }}>
            <defs>
              <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="hsl(var(--rule))" strokeDasharray="2 6" />
            <YAxis hide domain={[min - pad, max + pad / 2]} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'Geist Mono' }}
              tickMargin={8}
              interval="preserveStartEnd"
            />
            <Tooltip
              content={<BalanceTooltip currency={currency} />}
              cursor={{ stroke: 'hsl(var(--foreground) / 0.25)', strokeDasharray: '3 4' }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="hsl(var(--primary))"
              strokeWidth={2.25}
              fill="url(#heroFill)"
              isAnimationActive={!reduced}
              animationBegin={350}
              animationDuration={1700}
              animationEasing="ease-out"
              activeDot={{ r: 5, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--card))', strokeWidth: 3 }}
              dot={(props: { cx?: number; cy?: number; index?: number }) => {
                const { cx, cy, index } = props;
                if (index !== data.length - 1 || cx == null || cy == null) return <g key={`d-${index}`} />;
                // "Live" marker on today's value.
                return (
                  <g key="live">
                    <circle
                      cx={cx}
                      cy={cy}
                      r={6}
                      fill="hsl(var(--primary))"
                      className="animate-ping motion-reduce:hidden"
                      style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0.5 }}
                    />
                    <circle cx={cx} cy={cy} r={4.5} fill="hsl(var(--primary))" stroke="hsl(var(--card))" strokeWidth={2.5} />
                  </g>
                );
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
