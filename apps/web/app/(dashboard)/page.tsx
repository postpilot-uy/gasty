'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { StatCard } from '@/components/ui/stat-card';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { TrialBanner, UsageSummary } from '@/components/usage';
import { transactionsApi } from '@/lib/api/transactions';
import { useAuthStore } from '@/lib/stores/auth';
import { useCurrencyStore } from '@/lib/stores/currency';
import { getMonthName } from '@/lib/utils';
import { Plus, ArrowUpRight, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { getEffectiveDisplayCurrency, loadPreferences } = useCurrencyStore();
  const now = new Date();
  const currentMonth = getMonthName(now);
  const displayCurrency = user?.displayCurrency || user?.baseCurrency || 'USD';

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['summary', now.getMonth() + 1, now.getFullYear()],
    queryFn: () => transactionsApi.summary({
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }),
  });

  const { data: recentTransactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions', 'recent'],
    queryFn: () => transactionsApi.list({ page: 0, size: 5 }),
  });

  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const userName = user?.name?.split(' ')[0] || 'there';

  const isLoading = summaryLoading || transactionsLoading;

  // Transform data for components
  const categoryData = summary?.expensesByCategory?.slice(0, 6).map((cat, index) => ({
    id: cat.categoryId || `cat-${index}`,
    name: cat.categoryName,
    amount: cat.amount,
    percentage: cat.percentage,
    color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6'][index % 6],
  })) ?? [];

  const transactionData = recentTransactions?.content.map(t => ({
    id: t.id,
    description: t.description || 'No description',
    amount: t.amount,
    type: t.type.toLowerCase() as 'income' | 'expense',
    category: t.category?.name || 'Uncategorized',
    date: formatRelativeDate(t.date),
  })) ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Trial Banner */}
      <TrialBanner />

      {/* Header */}
      <motion.div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">
            {greeting}, {userName}!
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Here's your financial overview for {currentMonth}
          </p>
        </div>

        <Link
          href="/transactions"
          className="flex items-center gap-2 self-start bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </Link>
      </motion.div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              type="balance"
              amount={summary?.balance ?? 0}
              currency={displayCurrency}
            />
            <StatCard
              type="income"
              amount={summary?.totalIncome ?? 0}
              currency={displayCurrency}
            />
            <StatCard
              type="expense"
              amount={summary?.totalExpenses ?? 0}
              currency={displayCurrency}
            />
            <StatCard
              type="savings"
              amount={(summary?.totalIncome ?? 0) - (summary?.totalExpenses ?? 0)}
              currency={displayCurrency}
              label="This Month"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SpendingChart />
            </div>
            <div>
              {categoryData.length > 0 ? (
                <CategoryBreakdown categories={categoryData} />
              ) : (
                <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 text-center">
                  <p className="text-neutral-500">No expenses this month</p>
                  <p className="text-sm text-neutral-400 mt-1">Start tracking to see breakdown</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {transactionData.length > 0 ? (
              <RecentTransactions transactions={transactionData} />
            ) : (
              <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 text-center">
                <p className="text-neutral-500">No transactions yet</p>
                <Link href="/transactions" className="text-sm text-neutral-900 dark:text-neutral-100 font-medium mt-2 inline-block hover:underline">
                  Add your first transaction
                </Link>
              </div>
            )}

            {/* Usage Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <UsageSummary />
            </motion.div>
          </div>

          {/* Savings Goals Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  Savings Goals
                </h3>
                <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">PRO</span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">
                        Emergency Fund
                      </p>
                      <p className="text-sm text-neutral-500">$3,500 of $10,000</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">35%</p>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                    <motion.div
                      className="h-full bg-neutral-900 dark:bg-neutral-300 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '35%' }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </div>

                <Link
                  href="/settings/upgrade"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="font-medium">Upgrade to Create Goals</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}
