'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  X,
  PiggyBank,
  Calendar,
  TrendingUp,
  Check,
  XCircle,
  MinusCircle,
  PlusCircle,
} from 'lucide-react';
import { savingsApi } from '@/lib/api/savings';
import { formatCurrency, cn } from '@/lib/utils';
import { FeatureGate } from '@/components/premium/feature-gate';
import { useAuthStore } from '@/lib/stores/auth';
import type { SavingsGoal, SavingsGoalRequest, SavingsGoalStatus, SavingsContributionRequest } from '@/lib/api/types';

const statusLabels: Record<SavingsGoalStatus, string> = {
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const colorOptions = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280',
];

export default function SavingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Savings Goals
          </h1>
          <p className="text-neutral-500">
            Track your progress towards financial goals
          </p>
        </div>
      </div>

      <FeatureGate
        feature="Savings Goals"
        description="Create savings goals to track your progress towards big purchases, emergency funds, vacations, and more."
      >
        <SavingsContent />
      </FeatureGate>
    </div>
  );
}

function SavingsContent() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [statusFilter, setStatusFilter] = useState<SavingsGoalStatus | ''>('');

  const { data: goals, isLoading } = useQuery({
    queryKey: ['savings-goals', statusFilter],
    queryFn: () => savingsApi.list(statusFilter || undefined),
  });

  const deleteMutation = useMutation({
    mutationFn: savingsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: savingsApi.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this savings goal?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCancel = (id: string) => {
    if (confirm('Are you sure you want to cancel this goal?')) {
      cancelMutation.mutate(id);
    }
  };

  const handleEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingGoal(null);
    setIsModalOpen(true);
  };

  const handleContribute = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setIsContributeModalOpen(true);
  };

  const activeGoalsCount = goals?.filter(g => g.status === 'ACTIVE').length ?? 0;
  const isPremium = user?.subscriptionTier === 'PREMIUM';
  const canAddMore = user?.subscriptionTier === 'PRO' || activeGoalsCount < 5;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setStatusFilter('')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors text-sm',
              statusFilter === ''
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('ACTIVE')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors text-sm flex items-center gap-2',
              statusFilter === 'ACTIVE'
                ? 'bg-success-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Active
          </button>
          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors text-sm flex items-center gap-2',
              statusFilter === 'COMPLETED'
                ? 'bg-primary-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <Check className="w-4 h-4" />
            Completed
          </button>
        </div>

        <button
          onClick={handleAdd}
          disabled={!canAddMore}
          className="flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 self-start"
          title={!canAddMore ? 'Premium users can have up to 5 active goals. Upgrade to Pro for unlimited.' : undefined}
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {isPremium && (
        <p className="text-sm text-neutral-500">
          {activeGoalsCount}/5 active goals used (Upgrade to Pro for unlimited)
        </p>
      )}

      {isLoading ? (
        <div className="p-8 text-center text-neutral-500">Loading...</div>
      ) : goals?.length === 0 ? (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <PiggyBank className="w-8 h-8 text-neutral-400" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
            No savings goals yet
          </h3>
          <p className="text-neutral-500 mb-4">
            Create your first savings goal to start tracking your progress
          </p>
          <button
            onClick={handleAdd}
            className="inline-flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Create Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals?.map((goal, index) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                'bg-white dark:bg-neutral-900 rounded-2xl border p-5 group',
                goal.status === 'COMPLETED'
                  ? 'border-success-300 dark:border-success-700'
                  : goal.status === 'CANCELLED'
                    ? 'border-neutral-300 dark:border-neutral-600 opacity-60'
                    : 'border-neutral-200 dark:border-neutral-800'
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: goal.color || '#6b7280' }}
                  >
                    <PiggyBank className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {goal.name}
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className={cn(
                        'px-2 py-0.5 rounded-full text-xs font-medium',
                        goal.status === 'ACTIVE'
                          ? 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400'
                          : goal.status === 'COMPLETED'
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      )}>
                        {statusLabels[goal.status]}
                      </span>
                    </div>
                  </div>
                </div>

                {goal.status === 'ACTIVE' && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleContribute(goal)}
                      className="p-2 rounded-lg hover:bg-success-50 dark:hover:bg-success-900/20 text-neutral-500 hover:text-success-600"
                      title="Add/Withdraw"
                    >
                      <PlusCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(goal)}
                      className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleCancel(goal.id)}
                      className="p-2 rounded-lg hover:bg-warning-50 dark:hover:bg-warning-900/20 text-neutral-500 hover:text-warning-600"
                      title="Cancel goal"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {goal.status !== 'ACTIVE' && (
                  <button
                    onClick={() => handleDelete(goal.id)}
                    className="p-2 rounded-lg hover:bg-danger-50 dark:hover:bg-danger-900/20 text-neutral-500 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {goal.description && (
                <p className="text-sm text-neutral-500 mb-4 line-clamp-2">
                  {goal.description}
                </p>
              )}

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="h-3 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      goal.status === 'COMPLETED'
                        ? 'bg-success-500'
                        : 'bg-primary-500'
                    )}
                    style={{ width: `${Math.min(goal.percentageComplete, 100)}%` }}
                  />
                </div>
              </div>

              {/* Amount Info */}
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-neutral-500">
                  {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                </span>
                <span className={cn(
                  'font-semibold',
                  goal.status === 'COMPLETED'
                    ? 'text-success-600 dark:text-success-400'
                    : 'text-primary-600 dark:text-primary-400'
                )}>
                  {goal.percentageComplete.toFixed(0)}%
                </span>
              </div>

              {/* Target Date & Monthly Contribution */}
              {goal.status === 'ACTIVE' && (
                <div className="flex flex-wrap gap-3 text-sm">
                  {goal.targetDate && (
                    <div className="flex items-center gap-1.5 text-neutral-500">
                      <Calendar className="w-4 h-4" />
                      <span>{goal.daysRemaining} days left</span>
                    </div>
                  )}
                  {goal.monthlyContributionNeeded && (
                    <div className="flex items-center gap-1.5 text-neutral-500">
                      <TrendingUp className="w-4 h-4" />
                      <span>{formatCurrency(goal.monthlyContributionNeeded)}/mo needed</span>
                    </div>
                  )}
                </div>
              )}

              {goal.status === 'COMPLETED' && (
                <div className="flex items-center gap-2 text-sm text-success-600 dark:text-success-400">
                  <Check className="w-4 h-4" />
                  <span>Goal achieved!</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGoal(null);
        }}
        goal={editingGoal}
      />

      {/* Contribution Modal */}
      <ContributionModal
        isOpen={isContributeModalOpen}
        onClose={() => {
          setIsContributeModalOpen(false);
          setSelectedGoal(null);
        }}
        goal={selectedGoal}
      />
    </>
  );
}

// Goal Modal Component
function GoalModal({
  isOpen,
  onClose,
  goal,
}: {
  isOpen: boolean;
  onClose: () => void;
  goal: SavingsGoal | null;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(goal?.name ?? '');
  const [description, setDescription] = useState(goal?.description ?? '');
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount?.toString() ?? '');
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '');
  const [color, setColor] = useState(goal?.color ?? colorOptions[2]);

  useEffect(() => {
    if (goal) {
      setName(goal.name);
      setDescription(goal.description ?? '');
      setTargetAmount(goal.targetAmount.toString());
      setTargetDate(goal.targetDate ?? '');
      setColor(goal.color ?? colorOptions[2]);
    } else {
      setName('');
      setDescription('');
      setTargetAmount('');
      setTargetDate('');
      setColor(colorOptions[2]);
    }
  }, [goal, isOpen]);

  const createMutation = useMutation({
    mutationFn: savingsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SavingsGoalRequest }) =>
      savingsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: SavingsGoalRequest = {
      name,
      description: description || undefined,
      targetAmount: parseFloat(targetAmount),
      targetDate: targetDate || undefined,
      color,
    };

    if (goal) {
      updateMutation.mutate({ id: goal.id, data });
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
          className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              {goal ? 'Edit Goal' : 'Create Savings Goal'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Goal Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                placeholder="e.g., Emergency Fund, Vacation"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 resize-none"
                placeholder="What are you saving for?"
              />
            </div>

            {/* Target Amount */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Target Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                placeholder="0.00"
                required
              />
            </div>

            {/* Target Date */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Target Date (optional)
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Color
              </label>
              <div className="flex gap-2 flex-wrap">
                {colorOptions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      'w-8 h-8 rounded-lg transition-transform',
                      color === c && 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-white scale-110'
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : goal ? 'Save Changes' : 'Create Goal'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Contribution Modal Component
function ContributionModal({
  isOpen,
  onClose,
  goal,
}: {
  isOpen: boolean;
  onClose: () => void;
  goal: SavingsGoal | null;
}) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [isWithdraw, setIsWithdraw] = useState(false);

  useEffect(() => {
    setAmount('');
    setIsWithdraw(false);
  }, [isOpen]);

  const contributeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SavingsContributionRequest }) =>
      savingsApi.contribute(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      onClose();
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SavingsContributionRequest }) =>
      savingsApi.withdraw(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings-goals'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal) return;

    const data: SavingsContributionRequest = {
      amount: parseFloat(amount),
    };

    if (isWithdraw) {
      withdrawMutation.mutate({ id: goal.id, data });
    } else {
      contributeMutation.mutate({ id: goal.id, data });
    }
  };

  const isLoading = contributeMutation.isPending || withdrawMutation.isPending;

  if (!isOpen || !goal) return null;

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
          className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-2xl shadow-xl"
        >
          <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              {goal.name}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Current Progress */}
            <div className="text-center p-4 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
              <p className="text-sm text-neutral-500 mb-1">Current Balance</p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                {formatCurrency(goal.currentAmount)}
              </p>
              <p className="text-sm text-neutral-500">
                of {formatCurrency(goal.targetAmount)} ({goal.percentageComplete.toFixed(0)}%)
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsWithdraw(false)}
                className={cn(
                  'flex-1 py-2 rounded-xl font-medium transition-colors flex items-center justify-center gap-2',
                  !isWithdraw
                    ? 'bg-success-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                )}
              >
                <PlusCircle className="w-4 h-4" />
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsWithdraw(true)}
                className={cn(
                  'flex-1 py-2 rounded-xl font-medium transition-colors flex items-center justify-center gap-2',
                  isWithdraw
                    ? 'bg-warning-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                )}
              >
                <MinusCircle className="w-4 h-4" />
                Withdraw
              </button>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={isWithdraw ? goal.currentAmount : undefined}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                placeholder="0.00"
                required
              />
              {isWithdraw && (
                <p className="text-xs text-neutral-500 mt-1">
                  Maximum: {formatCurrency(goal.currentAmount)}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full py-3 rounded-xl font-medium hover:opacity-90 disabled:opacity-50',
                isWithdraw
                  ? 'bg-warning-600 text-white'
                  : 'bg-success-600 text-white'
              )}
            >
              {isLoading ? 'Processing...' : isWithdraw ? 'Withdraw' : 'Add Contribution'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
