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

// Budget types
export type BudgetPeriodType = 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface Budget {
  id: string;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  };
  limitAmount: number;
  currency: string;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
  periodType: BudgetPeriodType;
  alertEnabled: boolean;
  alertThreshold: number;
  overBudget: boolean;
  nearLimit: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetRequest {
  categoryId: string;
  limitAmount: number;
  currency?: string;
  periodType: BudgetPeriodType;
  alertEnabled?: boolean;
  alertThreshold?: number;
}

// Savings Goal types
export type SavingsGoalStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface SavingsGoal {
  id: string;
  name: string;
  description: string | null;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  remainingAmount: number;
  percentageComplete: number;
  targetDate: string | null;
  daysRemaining: number | null;
  monthlyContributionNeeded: number | null;
  iconName: string | null;
  color: string | null;
  status: SavingsGoalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SavingsGoalRequest {
  name: string;
  description?: string;
  targetAmount: number;
  currency?: string;
  targetDate?: string;
  iconName?: string;
  color?: string;
}

export interface SavingsContributionRequest {
  amount: number;
}

// Report types
export interface MonthlyReport {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  previousMonth: ReportComparison | null;
  previousYear: ReportComparison | null;
  expensesByCategory: CategoryBreakdown[];
  incomeByCategory: CategoryBreakdown[];
  dailyTrends: DailyTrend[];
}

export interface AnnualReport {
  year: number;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  averageMonthlyIncome: number;
  averageMonthlyExpenses: number;
  previousYear: ReportComparison | null;
  monthlyBreakdown: MonthlyBreakdown[];
  topExpenseCategories: CategoryBreakdown[];
  topIncomeCategories: CategoryBreakdown[];
}

export interface ReportComparison {
  income: number;
  expenses: number;
  netSavings: number;
  incomeChangePercent: number;
  expensesChangePercent: number;
  savingsChangePercent: number;
}

export interface CategoryBreakdown {
  categoryId: string | null;
  categoryName: string;
  categoryIcon?: string | null;
  categoryColor?: string | null;
  amount: number;
  percentage: number;
  budgetLimit?: number | null;
  overBudget?: boolean;
}

export interface DailyTrend {
  day: number;
  income: number;
  expenses: number;
}

export interface MonthlyBreakdown {
  month: number;
  monthName: string;
  income: number;
  expenses: number;
  netSavings: number;
}

// Trial types
export interface TrialStatus {
  active: boolean;
  available: boolean;
  expired: boolean;
  daysRemaining: number;
  startedAt: string | null;
  endsAt: string | null;
  trialTier: SubscriptionTier;
}

// Usage types
export interface ResourceUsage {
  used: number;
  limit: number;
  unlimited: boolean;
  remaining: number;
  percentUsed: number;
}

export interface UsageSummary {
  transactions: ResourceUsage;
  customCategories: ResourceUsage;
  savingsGoals: ResourceUsage;
  budgets: ResourceUsage;
  tier: SubscriptionTier;
  effectiveTier: SubscriptionTier;
}

export interface TierLimits {
  tier: SubscriptionTier;
  transactionsPerMonth: number;
  customCategories: number;
  savingsGoals: number;
  budgets: number;
  reportsAccess: boolean;
  bankConnectionAccess: boolean;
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
