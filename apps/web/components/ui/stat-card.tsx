'use client';

import { cn, formatCurrency, formatPercentage } from '@/lib/utils';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';

type StatType = 'balance' | 'income' | 'expense' | 'savings';

interface StatCardProps {
  type: StatType;
  amount: number;
  currency?: string;
  label?: string;
  trend?: number;
  className?: string;
}

const config: Record<StatType, {
  icon: typeof Wallet;
  colorClass: string;
  bgClass: string;
  defaultLabel: string;
  isGradient: boolean;
}> = {
  balance: {
    icon: Wallet,
    colorClass: 'text-white',
    bgClass: 'bg-gradient-to-br from-neutral-800 to-neutral-900 dark:from-neutral-700 dark:to-neutral-800',
    defaultLabel: 'Total Balance',
    isGradient: true,
  },
  income: {
    icon: TrendingUp,
    colorClass: 'text-success-600 dark:text-success-400',
    bgClass: 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800',
    defaultLabel: 'Income',
    isGradient: false,
  },
  expense: {
    icon: TrendingDown,
    colorClass: 'text-danger-600 dark:text-danger-400',
    bgClass: 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800',
    defaultLabel: 'Expenses',
    isGradient: false,
  },
  savings: {
    icon: PiggyBank,
    colorClass: 'text-accent-600 dark:text-accent-400',
    bgClass: 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800',
    defaultLabel: 'Savings',
    isGradient: false,
  },
};

export function StatCard({ type, amount, currency = 'USD', label, trend, className }: StatCardProps) {
  const { icon: Icon, colorClass, bgClass, defaultLabel, isGradient } = config[type];
  const displayLabel = label || defaultLabel;

  if (isGradient) {
    // Balance card with gradient
    return (
      <motion.div
        className={cn(
          bgClass,
          'p-6 rounded-2xl text-white relative overflow-hidden shadow-lg',
          className
        )}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        whileHover={{ scale: 1.01 }}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-white/5 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-white/70 font-medium text-sm uppercase tracking-wide">
              {displayLabel}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-4xl font-bold tracking-tight tabular-nums">
              {formatCurrency(amount, currency)}
            </span>

            {trend !== undefined && (
              <div className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium',
                trend >= 0 ? 'bg-success-500/20 text-success-300' : 'bg-danger-500/20 text-danger-300'
              )}>
                {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{formatPercentage(trend)}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Neutral cards for income/expense/savings
  return (
    <motion.div
      className={cn(
        bgClass,
        'p-5 rounded-2xl relative overflow-hidden',
        className
      )}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.01 }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className={cn('p-2 rounded-lg',
          type === 'income' && 'bg-success-100 dark:bg-success-900/30',
          type === 'expense' && 'bg-danger-100 dark:bg-danger-900/30',
          type === 'savings' && 'bg-accent-100 dark:bg-accent-900/30'
        )}>
          <Icon className={cn('w-5 h-5', colorClass)} />
        </div>
        <span className="text-neutral-500 dark:text-neutral-400 font-medium text-sm uppercase tracking-wide">
          {displayLabel}
        </span>
      </div>

      <div className="flex items-end justify-between">
        <span className={cn('text-3xl font-bold tracking-tight tabular-nums', colorClass)}>
          {formatCurrency(amount, currency)}
        </span>

        {trend !== undefined && (
          <div className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
            trend >= 0
              ? 'bg-success-100 dark:bg-success-900/30 text-success-600 dark:text-success-400'
              : 'bg-danger-100 dark:bg-danger-900/30 text-danger-600 dark:text-danger-400'
          )}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{formatPercentage(trend)}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
