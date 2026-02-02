// Shared types for the Gastos app
// These types mirror the backend DTOs

export type TransactionType = 'INCOME' | 'EXPENSE';
export type UserSubscriptionTier = 'FREE' | 'PREMIUM' | 'PRO';

// Re-export subscription utilities
export {
  type SubscriptionTier,
  type TierLimits,
  type PremiumFeature,
  TIER_LIMITS,
  PREMIUM_FEATURES,
  PRICING,
  canAccessFeature,
  getRemainingLimit,
} from './subscription';

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  subscriptionTier: UserSubscriptionTier;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: TransactionType;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Pick<Category, 'id' | 'name' | 'icon' | 'color'> | null;
  date: string;
  description: string | null;
  receiptUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  month: number;
  year: number;
  expensesByCategory: CategorySummary[];
  incomeByCategory: CategorySummary[];
}

export interface CategorySummary {
  categoryId: string | null;
  categoryName: string;
  amount: number;
  percentage: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
