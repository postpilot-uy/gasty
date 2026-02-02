export type TransactionType = 'INCOME' | 'EXPENSE';
export type SubscriptionTier = 'FREE' | 'PREMIUM' | 'PRO';
export type RecurringFrequency = 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'YEARLY';

// Currency types
export interface Currency {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  isActive: boolean;
}

export interface ConversionResponse {
  originalAmount: number;
  fromCurrency: string;
  convertedAmount: number | null;
  toCurrency: string;
  rate: number | null;
  rateDate: string;
  error: string | null;
}

export interface UserPreferences {
  baseCurrency: string;
  displayCurrency: string | null;
  locale: string;
}

export interface UserPreferencesRequest {
  baseCurrency?: string;
  displayCurrency?: string | null;
  locale?: string;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  subscriptionTier: SubscriptionTier;
  baseCurrency: string;
  displayCurrency: string | null;
  locale: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: TransactionType;
  isDefault: boolean;
}

export interface CategoryRequest {
  name: string;
  icon?: string;
  color?: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  baseCurrencyAmount: number | null;
  exchangeRateUsed: number | null;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  } | null;
  date: string;
  description: string | null;
  receiptUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRequest {
  type: TransactionType;
  amount: number;
  currency?: string;
  categoryId?: string;
  date: string;
  description?: string;
  receiptUrl?: string;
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

// Recurring Transaction types
export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  } | null;
  description: string | null;
  frequency: RecurringFrequency;
  dayOfPeriod: number | null;
  startDate: string;
  endDate: string | null;
  lastProcessedDate: string | null;
  nextOccurrence: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringTransactionRequest {
  type: TransactionType;
  amount: number;
  currency?: string;
  categoryId?: string;
  description?: string;
  frequency: RecurringFrequency;
  dayOfPeriod?: number;
  startDate: string;
  endDate?: string;
}
