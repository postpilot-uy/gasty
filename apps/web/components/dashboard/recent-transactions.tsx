'use client';

import { GlassCard } from '@/components/ui/glass-card';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Utensils,
  Car,
  Zap,
  Film,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import Link from 'next/link';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

const categoryIcons: Record<string, typeof ShoppingBag> = {
  'Food & Dining': Utensils,
  Shopping: ShoppingBag,
  Transportation: Car,
  'Bills & Utilities': Zap,
  Entertainment: Film,
};

const defaultTransactions: Transaction[] = [
  { id: '1', description: 'Grocery Store', amount: 85.50, type: 'expense', category: 'Food & Dining', date: 'Today' },
  { id: '2', description: 'Salary Deposit', amount: 4500, type: 'income', category: 'Income', date: 'Yesterday' },
  { id: '3', description: 'Uber Ride', amount: 24.00, type: 'expense', category: 'Transportation', date: 'Yesterday' },
  { id: '4', description: 'Netflix Subscription', amount: 15.99, type: 'expense', category: 'Entertainment', date: '2 days ago' },
  { id: '5', description: 'Amazon Purchase', amount: 156.00, type: 'expense', category: 'Shopping', date: '3 days ago' },
];

export function RecentTransactions({ transactions = defaultTransactions }) {
  return (
    <GlassCard className="p-6" hover={false}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Recent Transactions
        </h3>
        <Link
          href="/transactions"
          className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
        >
          View All
        </Link>
      </div>

      <div className="space-y-3">
        {transactions.map((transaction, index) => {
          const Icon = categoryIcons[transaction.category] || MoreHorizontal;
          const isIncome = transaction.type === 'income';

          return (
            <motion.div
              key={transaction.id}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {/* Icon */}
              <div
                className={`p-3 rounded-xl ${
                  isIncome
                    ? 'bg-success-100 dark:bg-success-900/30'
                    : 'bg-neutral-100 dark:bg-neutral-800'
                }`}
              >
                {isIncome ? (
                  <ArrowDownRight className="w-5 h-5 text-success-600 dark:text-success-400" />
                ) : (
                  <Icon className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                  {transaction.description}
                </p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {transaction.category} · {transaction.date}
                </p>
              </div>

              {/* Amount */}
              <div className="text-right">
                <p
                  className={`font-semibold tabular-nums ${
                    isIncome
                      ? 'text-success-600 dark:text-success-400'
                      : 'text-neutral-900 dark:text-neutral-100'
                  }`}
                >
                  {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                </p>
              </div>

              {/* Hover arrow */}
              <ArrowUpRight className="w-4 h-4 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
