'use client';

import { GlassCard } from '@/components/ui/glass-card';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';

interface CategoryData {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface CategoryBreakdownProps {
  categories?: CategoryData[];
  title?: string;
}

const defaultCategories: CategoryData[] = [
  { id: '1', name: 'Food & Dining', amount: 850, percentage: 35, color: '#ef4444' },
  { id: '2', name: 'Transportation', amount: 420, percentage: 17, color: '#f97316' },
  { id: '3', name: 'Shopping', amount: 380, percentage: 16, color: '#eab308' },
  { id: '4', name: 'Bills & Utilities', amount: 350, percentage: 14, color: '#22c55e' },
  { id: '5', name: 'Entertainment', amount: 280, percentage: 12, color: '#06b6d4' },
  { id: '6', name: 'Other', amount: 150, percentage: 6, color: '#8b5cf6' },
];

export function CategoryBreakdown({
  categories = defaultCategories,
  title = 'Spending by Category',
}: CategoryBreakdownProps) {
  const total = categories.reduce((sum, cat) => sum + cat.amount, 0);

  return (
    <GlassCard className="p-6" hover={false}>
      <h3 className="text-lg font-semibold mb-6 text-neutral-900 dark:text-neutral-100">
        {title}
      </h3>

      {/* Visual Bar */}
      <div className="h-4 rounded-full overflow-hidden flex mb-6 bg-neutral-100 dark:bg-neutral-800">
        {categories.map((cat, index) => (
          <motion.div
            key={cat.id}
            className="h-full"
            style={{ backgroundColor: cat.color }}
            initial={{ width: 0 }}
            animate={{ width: `${cat.percentage}%` }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          />
        ))}
      </div>

      {/* Category List */}
      <div className="space-y-4">
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            className="flex items-center justify-between group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-neutral-700 dark:text-neutral-300 group-hover:text-neutral-900 dark:group-hover:text-neutral-100 transition-colors">
                {category.name}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                {category.percentage}%
              </span>
              <span className="font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {formatCurrency(category.amount)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Total */}
      <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-700 flex justify-between">
        <span className="font-medium text-neutral-600 dark:text-neutral-400">Total</span>
        <span className="font-bold text-lg tabular-nums">{formatCurrency(total)}</span>
      </div>
    </GlassCard>
  );
}
