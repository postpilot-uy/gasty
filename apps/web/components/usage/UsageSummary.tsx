'use client';

import { GlassCard } from '@/components/ui/glass-card';
import { UsageBar } from './UsageBar';
import { useUsage } from '@/hooks/useUsage';
import { Loader2, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export function UsageSummary() {
  const { usage, isLoading, error } = useUsage();

  if (isLoading) {
    return (
      <GlassCard className="p-4" hover={false}>
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-neutral-400" />
        </div>
      </GlassCard>
    );
  }

  if (error || !usage) {
    return null;
  }

  const showUpgradePrompt =
    !usage.transactions.unlimited &&
    (usage.transactions.percentUsed >= 80 ||
      usage.customCategories.percentUsed >= 80);

  return (
    <GlassCard className="p-4" hover={false}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-neutral-500" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Usage This Month
          </h3>
        </div>
        <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
          {usage.effectiveTier}
        </span>
      </div>

      <div className="space-y-3">
        <UsageBar label="Transactions" usage={usage.transactions} />
        <UsageBar label="Custom Categories" usage={usage.customCategories} />
        {usage.effectiveTier !== 'FREE' && (
          <>
            <UsageBar label="Savings Goals" usage={usage.savingsGoals} />
            <UsageBar label="Budgets" usage={usage.budgets} />
          </>
        )}
      </div>

      {showUpgradePrompt && (
        <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
          <Link
            href="/settings/upgrade"
            className="block w-full text-center py-2 px-4 rounded-lg bg-gradient-hero-vibrant text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Upgrade for more
          </Link>
        </div>
      )}
    </GlassCard>
  );
}
