'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  X,
  AlertTriangle,
  Target,
} from 'lucide-react';
import { budgetsApi } from '@/lib/api/budgets';
import { categoriesApi } from '@/lib/api/categories';
import { formatCurrency, cn } from '@/lib/utils';
import { FeatureGate } from '@/components/premium/feature-gate';
import { useAuthStore } from '@/lib/stores/auth';
import type { Budget, BudgetRequest, BudgetPeriodType, Category } from '@/lib/api/types';

const periodLabels: Record<BudgetPeriodType, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

export default function BudgetsPage() {
  const { user } = useAuthStore();
  const isPremium = user?.subscriptionTier === 'PREMIUM' || user?.subscriptionTier === 'PRO';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Budgets
          </h1>
          <p className="text-neutral-500">
            Set spending limits for each category
          </p>
        </div>
      </div>

      <FeatureGate
        feature="Budget Tracking"
        description="Create budgets for each category to track your spending limits and receive alerts when you're close to exceeding them."
      >
        <BudgetsContent />
      </FeatureGate>
    </div>
  );
}

function BudgetsContent() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const { data: budgets, isLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: () => budgetsApi.list(),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: budgetsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this budget?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const expenseCategories = categories?.filter(c => c.type === 'EXPENSE') ?? [];
  const usedCategoryIds = budgets?.map(b => b.category.id) ?? [];
  const availableCategories = expenseCategories.filter(c => !usedCategoryIds.includes(c.id));

  return (
    <>
      <div className="flex justify-end">
        <button
          onClick={handleAdd}
          disabled={availableCategories.length === 0}
          className="flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          Add Budget
        </button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-neutral-500">Loading...</div>
      ) : budgets?.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <Target className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
            No budgets yet
          </h3>
          <p className="text-neutral-500 mb-4">
            Create your first budget to start tracking spending limits
          </p>
          <button
            onClick={handleAdd}
            className="inline-flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Create Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets?.map((budget, index) => (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                'bg-white dark:bg-neutral-900 rounded-2xl border p-5 group',
                budget.overBudget
                  ? 'border-danger-300 dark:border-danger-700'
                  : budget.nearLimit
                    ? 'border-warning-300 dark:border-warning-700'
                    : 'border-neutral-200 dark:border-neutral-800'
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: budget.category.color || '#6b7280' }}
                  >
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-neutral-100">
                      {budget.category.name}
                    </p>
                    <p className="text-sm text-neutral-500">
                      {periodLabels[budget.periodType]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(budget)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="p-2 rounded-lg hover:bg-danger-50 dark:hover:bg-danger-900/20 text-neutral-500 hover:text-danger-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="h-3 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      budget.overBudget
                        ? 'bg-danger-500'
                        : budget.nearLimit
                          ? 'bg-warning-500'
                          : 'bg-success-500'
                    )}
                    style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}
                  />
                </div>
              </div>

              {/* Amount Info */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-500">
                  {formatCurrency(budget.spentAmount)} of {formatCurrency(budget.limitAmount)}
                </span>
                <span className={cn(
                  'font-medium',
                  budget.overBudget
                    ? 'text-danger-600 dark:text-danger-400'
                    : budget.nearLimit
                      ? 'text-warning-600 dark:text-warning-400'
                      : 'text-success-600 dark:text-success-400'
                )}>
                  {budget.percentageUsed.toFixed(0)}%
                </span>
              </div>

              {/* Alert */}
              {(budget.overBudget || budget.nearLimit) && (
                <div className={cn(
                  'mt-3 flex items-center gap-2 text-sm p-2 rounded-lg',
                  budget.overBudget
                    ? 'bg-danger-50 dark:bg-danger-900/20 text-danger-700 dark:text-danger-300'
                    : 'bg-warning-50 dark:bg-warning-900/20 text-warning-700 dark:text-warning-300'
                )}>
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>
                    {budget.overBudget
                      ? `Over budget by ${formatCurrency(Math.abs(budget.remainingAmount))}`
                      : `${(100 - budget.percentageUsed).toFixed(0)}% remaining`
                    }
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Budget Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        budget={editingBudget}
        categories={editingBudget ? expenseCategories : availableCategories}
      />
    </>
  );
}

// Budget Modal Component
function BudgetModal({
  isOpen,
  onClose,
  budget,
  categories,
}: {
  isOpen: boolean;
  onClose: () => void;
  budget: Budget | null;
  categories: Category[];
}) {
  const queryClient = useQueryClient();
  const [categoryId, setCategoryId] = useState(budget?.category.id ?? '');
  const [limitAmount, setLimitAmount] = useState(budget?.limitAmount?.toString() ?? '');
  const [periodType, setPeriodType] = useState<BudgetPeriodType>(budget?.periodType ?? 'MONTHLY');
  const [alertEnabled, setAlertEnabled] = useState(budget?.alertEnabled ?? true);
  const [alertThreshold, setAlertThreshold] = useState(budget?.alertThreshold?.toString() ?? '80');

  useEffect(() => {
    if (budget) {
      setCategoryId(budget.category.id);
      setLimitAmount(budget.limitAmount.toString());
      setPeriodType(budget.periodType);
      setAlertEnabled(budget.alertEnabled);
      setAlertThreshold(budget.alertThreshold.toString());
    } else {
      setCategoryId('');
      setLimitAmount('');
      setPeriodType('MONTHLY');
      setAlertEnabled(true);
      setAlertThreshold('80');
    }
  }, [budget, isOpen]);

  const createMutation = useMutation({
    mutationFn: budgetsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: BudgetRequest }) =>
      budgetsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: BudgetRequest = {
      categoryId,
      limitAmount: parseFloat(limitAmount),
      periodType,
      alertEnabled,
      alertThreshold: parseInt(alertThreshold),
    };

    if (budget) {
      updateMutation.mutate({ id: budget.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl"
        >
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              {budget ? 'Edit Budget' : 'Create Budget'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                required
                disabled={!!budget}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Limit Amount */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Spending Limit
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                placeholder="0.00"
                required
              />
            </div>

            {/* Period Type */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Budget Period
              </label>
              <div className="flex gap-2">
                {(['WEEKLY', 'MONTHLY', 'YEARLY'] as BudgetPeriodType[]).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setPeriodType(period)}
                    className={cn(
                      'flex-1 py-2 rounded-xl font-medium transition-colors text-sm',
                      periodType === period
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    )}
                  >
                    {periodLabels[period]}
                  </button>
                ))}
              </div>
            </div>

            {/* Alert Threshold */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                <input
                  type="checkbox"
                  checked={alertEnabled}
                  onChange={(e) => setAlertEnabled(e.target.checked)}
                  className="rounded"
                />
                Alert when spending reaches
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(e.target.value)}
                  disabled={!alertEnabled}
                  className="w-20 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 disabled:opacity-50"
                />
                <span className="text-neutral-600 dark:text-neutral-400">% of budget</span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : budget ? 'Save Changes' : 'Create Budget'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
