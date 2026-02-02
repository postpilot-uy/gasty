'use client';

import { GlassCard } from '@/components/ui/glass-card';
import { formatCurrencyCompact } from '@/lib/utils';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ChartData {
  name: string;
  income: number;
  expenses: number;
}

const defaultData: ChartData[] = [
  { name: 'Jan', income: 4200, expenses: 2800 },
  { name: 'Feb', income: 4500, expenses: 3200 },
  { name: 'Mar', income: 4300, expenses: 2900 },
  { name: 'Apr', income: 4800, expenses: 3100 },
  { name: 'May', income: 5200, expenses: 3400 },
  { name: 'Jun', income: 4900, expenses: 3000 },
];

interface SpendingChartProps {
  data?: ChartData[];
  title?: string;
}

export function SpendingChart({
  data = defaultData,
  title = 'Income vs Expenses',
}: SpendingChartProps) {
  return (
    <GlassCard className="p-6" hover={false}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-success-500 to-accent-500" />
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Income</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-danger-500 to-warning-500" />
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Expenses</span>
          </div>
        </div>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="currentColor"
              className="text-neutral-200 dark:text-neutral-800"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'currentColor', fontSize: 12 }}
              className="text-neutral-500"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'currentColor', fontSize: 12 }}
              className="text-neutral-500"
              tickFormatter={(value) => formatCurrencyCompact(value)}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload) return null;
                return (
                  <div className="glass-card p-3 !rounded-xl">
                    <p className="font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                      {label}
                    </p>
                    {payload.map((entry, index) => (
                      <p key={index} className="text-sm flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: entry.color as string }}
                        />
                        <span className="text-neutral-600 dark:text-neutral-400">
                          {entry.name}:
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatCurrencyCompact(entry.value as number)}
                        </span>
                      </p>
                    ))}
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#22c55e"
              strokeWidth={2}
              fill="url(#incomeGradient)"
              name="Income"
            />
            <Area
              type="monotone"
              dataKey="expenses"
              stroke="#ef4444"
              strokeWidth={2}
              fill="url(#expenseGradient)"
              name="Expenses"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
