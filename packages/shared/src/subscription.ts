/**
 * Gasty Subscription Tiers Configuration
 *
 * Free tier has limits, Premium unlocks everything.
 */

export type SubscriptionTier = 'free' | 'premium';

export interface TierLimits {
  maxSavingsGoals: number;
  maxCustomCategories: number;
  budgetsEnabled: boolean;
  advancedReportsEnabled: boolean;
  exportEnabled: boolean;
  multiDeviceSync: boolean;
}

export const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  free: {
    maxSavingsGoals: 1,
    maxCustomCategories: 3,
    budgetsEnabled: false,
    advancedReportsEnabled: false,
    exportEnabled: false,
    multiDeviceSync: false,
  },
  premium: {
    maxSavingsGoals: Infinity,
    maxCustomCategories: Infinity,
    budgetsEnabled: true,
    advancedReportsEnabled: true,
    exportEnabled: true,
    multiDeviceSync: true,
  },
};

export type PremiumFeature =
  | 'budgets'
  | 'unlimited_goals'
  | 'unlimited_categories'
  | 'advanced_reports'
  | 'export'
  | 'multi_device';

export const PREMIUM_FEATURES: Record<PremiumFeature, {
  name: string;
  description: string;
  icon: string;
}> = {
  budgets: {
    name: 'Budget Planning',
    description: 'Set monthly budgets per category and track spending limits',
    icon: 'Target',
  },
  unlimited_goals: {
    name: 'Unlimited Savings Goals',
    description: 'Create as many savings goals as you need',
    icon: 'PiggyBank',
  },
  unlimited_categories: {
    name: 'Unlimited Categories',
    description: 'Organize expenses with unlimited custom categories',
    icon: 'FolderPlus',
  },
  advanced_reports: {
    name: 'Advanced Reports',
    description: 'Detailed analytics, trends, and insights',
    icon: 'BarChart3',
  },
  export: {
    name: 'Data Export',
    description: 'Export your data to CSV, PDF, or Excel',
    icon: 'Download',
  },
  multi_device: {
    name: 'Multi-Device Sync',
    description: 'Access your data from any device',
    icon: 'Smartphone',
  },
};

export const PRICING = {
  monthly: {
    price: 4.99,
    currency: 'USD',
    interval: 'month' as const,
    savings: null,
  },
  yearly: {
    price: 39.99,
    currency: 'USD',
    interval: 'year' as const,
    savings: 33, // percentage
  },
};

export function canAccessFeature(
  tier: SubscriptionTier,
  feature: PremiumFeature
): boolean {
  const limits = TIER_LIMITS[tier];

  switch (feature) {
    case 'budgets':
      return limits.budgetsEnabled;
    case 'unlimited_goals':
      return limits.maxSavingsGoals === Infinity;
    case 'unlimited_categories':
      return limits.maxCustomCategories === Infinity;
    case 'advanced_reports':
      return limits.advancedReportsEnabled;
    case 'export':
      return limits.exportEnabled;
    case 'multi_device':
      return limits.multiDeviceSync;
    default:
      return false;
  }
}

export function getRemainingLimit(
  tier: SubscriptionTier,
  limitType: 'goals' | 'categories',
  currentCount: number
): number {
  const limits = TIER_LIMITS[tier];
  const max = limitType === 'goals' ? limits.maxSavingsGoals : limits.maxCustomCategories;

  if (max === Infinity) return Infinity;
  return Math.max(0, max - currentCount);
}
