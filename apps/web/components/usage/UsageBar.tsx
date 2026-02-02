'use client';

import { cn } from '@/lib/utils';
import type { ResourceUsage } from '@/lib/api/types';

interface UsageBarProps {
  label: string;
  usage: ResourceUsage;
  className?: string;
}

export function UsageBar({ label, usage, className }: UsageBarProps) {
  if (usage.unlimited) {
    return (
      <div className={cn('space-y-1', className)}>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600 dark:text-neutral-400">{label}</span>
          <span className="text-neutral-900 dark:text-neutral-100 font-medium">
            {usage.used} / ∞
          </span>
        </div>
        <div className="h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-emerald-400 to-emerald-500 opacity-50" />
        </div>
      </div>
    );
  }

  const isNearLimit = usage.percentUsed >= 80;
  const isAtLimit = usage.remaining === 0;

  const barColor = isAtLimit
    ? 'bg-gradient-to-r from-red-400 to-red-500'
    : isNearLimit
    ? 'bg-gradient-to-r from-amber-400 to-amber-500'
    : 'bg-gradient-to-r from-emerald-400 to-emerald-500';

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-neutral-600 dark:text-neutral-400">{label}</span>
        <span
          className={cn(
            'font-medium',
            isAtLimit
              ? 'text-red-500'
              : isNearLimit
              ? 'text-amber-500'
              : 'text-neutral-900 dark:text-neutral-100'
          )}
        >
          {usage.used} / {usage.limit}
        </span>
      </div>
      <div className="h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
        <div
          className={cn('h-full transition-all duration-300', barColor)}
          style={{ width: `${Math.min(100, usage.percentUsed)}%` }}
        />
      </div>
    </div>
  );
}
