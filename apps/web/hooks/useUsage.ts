'use client';

import { useState, useEffect, useCallback } from 'react';
import { usageApi } from '@/lib/api/usage';
import type { UsageSummary, TierLimits } from '@/lib/api/types';

interface UseUsageReturn {
  usage: UsageSummary | null;
  limits: TierLimits | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  isNearLimit: (resourceKey: keyof Pick<UsageSummary, 'transactions' | 'customCategories' | 'savingsGoals' | 'budgets'>) => boolean;
  isAtLimit: (resourceKey: keyof Pick<UsageSummary, 'transactions' | 'customCategories' | 'savingsGoals' | 'budgets'>) => boolean;
}

const NEAR_LIMIT_THRESHOLD = 80; // 80% is considered "near limit"

export function useUsage(): UseUsageReturn {
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [limits, setLimits] = useState<TierLimits | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsage = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [usageData, limitsData] = await Promise.all([
        usageApi.getSummary(),
        usageApi.getLimits(),
      ]);
      setUsage(usageData);
      setLimits(limitsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load usage data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isNearLimit = useCallback(
    (resourceKey: keyof Pick<UsageSummary, 'transactions' | 'customCategories' | 'savingsGoals' | 'budgets'>): boolean => {
      if (!usage) return false;
      const resource = usage[resourceKey];
      if (resource.unlimited) return false;
      return resource.percentUsed >= NEAR_LIMIT_THRESHOLD;
    },
    [usage]
  );

  const isAtLimit = useCallback(
    (resourceKey: keyof Pick<UsageSummary, 'transactions' | 'customCategories' | 'savingsGoals' | 'budgets'>): boolean => {
      if (!usage) return false;
      const resource = usage[resourceKey];
      if (resource.unlimited) return false;
      return resource.remaining === 0;
    },
    [usage]
  );

  useEffect(() => {
    loadUsage();
  }, [loadUsage]);

  return {
    usage,
    limits,
    isLoading,
    error,
    refresh: loadUsage,
    isNearLimit,
    isAtLimit,
  };
}
