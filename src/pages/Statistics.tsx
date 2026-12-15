import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatisticsPeriod, StatisticsReport } from '@/types';
import { getStatistics } from '@/services/reportService';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { DataCard, ErrorState, FilterTabs, LoadingState, Money, PageHeader, StatTile } from '@/components/common';

const PERIOD_OPTIONS: { value: StatisticsPeriod; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

// Shared chart styling for this page.
const AXIS_TICK = { fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'Geist Mono' };
const TOOLTIP_STYLE = {
  backgroundColor: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  fontSize: 12,
};
const compactMoney = (value: number) => (value >= 1000 ? `$${(value / 1000).toFixed(0)}k` : `$${value}`);

const Statistics = () => {
  const [period, setPeriod] = useState<StatisticsPeriod>('monthly');
  const [report, setReport] = useState<StatisticsReport | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadStatistics() {
      try {
        setReport(await getStatistics(period));
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadStatistics();
  }, [period]);

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!report) return <LoadingState />;

  const totalIncome = report.incomeVsExpenses.reduce((sum, point) => sum + point.income, 0);
  const totalExpenses = report.incomeVsExpenses.reduce((sum, point) => sum + point.expenses, 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;
  const periodLabel = PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? '';
  const categoryTotal = report.categoryBreakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader title="Statistics" description="Trends in what comes in and what goes out.">
        <FilterTabs<StatisticsPeriod> options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatTile label="Total income" value={<Money amount={totalIncome} signed />} />
        <StatTile label="Total spent" value={<Money amount={-totalExpenses} />} />
        <StatTile label="Net saved" value={<Money amount={netSavings} />} />
        <StatTile label="Savings rate" value={formatPercentage(savingsRate)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
        <DataCard title="Income vs spending" eyebrow={periodLabel}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.incomeVsExpenses} barGap={6}>
                <CartesianGrid strokeDasharray="2 6" stroke="hsl(var(--rule))" vertical={false} />
                <XAxis dataKey="period" tick={AXIS_TICK} tickLine={false} axisLine={false} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={compactMoney} width={48} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'hsl(var(--muted) / 0.5)' }} formatter={(value: number) => formatCurrency(value, 'USD')} />
                <Bar dataKey="income" name="Income" fill="hsl(var(--income))" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Spending" fill="hsl(var(--foreground) / 0.75)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-income" /> Income
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-foreground/75" /> Spending
            </span>
          </div>
        </DataCard>

        <DataCard title="Spending trend" eyebrow={periodLabel}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.expenseTrend}>
                <CartesianGrid strokeDasharray="2 6" stroke="hsl(var(--rule))" vertical={false} />
                <XAxis dataKey="date" tick={AXIS_TICK} tickLine={false} axisLine={false} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={compactMoney} width={48} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value: number) => [formatCurrency(value, 'USD'), 'Spent']} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.25}
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3.5 }}
                  activeDot={{ r: 5, fill: 'hsl(var(--primary))', stroke: 'hsl(var(--card))', strokeWidth: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </DataCard>

        <DataCard title="Spending by category" eyebrow="This month">
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={report.categoryBreakdown}
                  dataKey="amount"
                  nameKey="categoryName"
                  innerRadius="62%"
                  outerRadius="90%"
                  paddingAngle={2.5}
                  cornerRadius={4}
                  stroke="none"
                >
                  {report.categoryBreakdown.map((item) => (
                    <Cell key={item.categoryId} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value: number, name: string) => [formatCurrency(value, 'USD'), name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </DataCard>

        <DataCard title="Category breakdown" eyebrow="This month">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="eyebrow text-[10px] font-normal text-left pb-3">Category</th>
                <th className="eyebrow text-[10px] font-normal text-right pb-3">Amount</th>
                <th className="eyebrow text-[10px] font-normal text-right pb-3">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {report.categoryBreakdown.map((item) => {
                const share = categoryTotal > 0 ? Math.round((item.amount / categoryTotal) * 100) : 0;
                return (
                  <tr key={item.categoryId}>
                    <td className="py-3.5">
                      <span className="flex items-center gap-2.5 text-foreground">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.categoryName}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <Money amount={item.amount} className="text-foreground" />
                    </td>
                    <td className="py-3.5">
                      <span className="flex items-center justify-end gap-2">
                        <span className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <span className="block h-full rounded-full" style={{ width: `${share}%`, backgroundColor: item.color }} />
                        </span>
                        <span className="figure text-xs text-muted-foreground w-9 text-right">{share}%</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataCard>
      </div>
    </div>
  );
};

export default Statistics;
