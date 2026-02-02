'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Repeat,
  TrendingUp,
  TrendingDown,
  Edit,
  Trash2,
  SkipForward,
  Play,
  Pause,
  X,
  Calendar,
  Clock,
} from 'lucide-react';
import { recurringApi } from '@/lib/api/recurring';
import { categoriesApi } from '@/lib/api/categories';
import { formatCurrency, cn } from '@/lib/utils';
import { CurrencySelector } from '@/components/currency/CurrencySelector';
import { useCurrencyStore } from '@/lib/stores/currency';
import { useAuthStore } from '@/lib/stores/auth';
import type {
  RecurringTransaction,
  RecurringTransactionRequest,
  TransactionType,
  RecurringFrequency,
  Category,
} from '@/lib/api/types';

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Every 2 weeks',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatNextOccurrence(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  if (date <= today) return 'Today';
  if (date <= tomorrow) return 'Tomorrow';
  if (date < nextWeek) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function RecurringPage() {
  const queryClient = useQueryClient();
  const [showInactive, setShowInactive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | null>(null);

  const { data: recurring, isLoading } = useQuery({
    queryKey: ['recurring', showInactive ? undefined : true],
    queryFn: () => recurringApi.list({ active: showInactive ? undefined : true }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: recurringApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
    },
  });

  const skipMutation = useMutation({
    mutationFn: recurringApi.skip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      recurringApi.toggle(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this recurring transaction?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSkip = (id: string) => {
    skipMutation.mutate(id);
  };

  const handleToggle = (id: string, currentActive: boolean) => {
    toggleMutation.mutate({ id, active: !currentActive });
  };

  const handleEdit = (transaction: RecurringTransaction) => {
    setEditingRecurring(transaction);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingRecurring(null);
    setIsModalOpen(true);
  };

  const activeCount = recurring?.filter((r) => r.active).length ?? 0;
  const inactiveCount = recurring?.filter((r) => !r.active).length ?? 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Recurring Transactions
          </h1>
          <p className="text-neutral-500">
            {activeCount} active{inactiveCount > 0 && `, ${inactiveCount} inactive`}
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity self-start"
        >
          <Plus className="w-4 h-4" />
          Add Recurring
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowInactive(false)}
          className={cn(
            'px-4 py-2 rounded-xl font-medium transition-colors',
            !showInactive
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          Active Only
        </button>
        <button
          onClick={() => setShowInactive(true)}
          className={cn(
            'px-4 py-2 rounded-xl font-medium transition-colors',
            showInactive
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          Show All
        </button>
      </div>

      {/* Recurring List */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-neutral-500">Loading...</div>
        ) : !recurring || recurring.length === 0 ? (
          <div className="p-8 text-center">
            <Repeat className="w-12 h-12 mx-auto text-neutral-300 dark:text-neutral-600 mb-3" />
            <p className="text-neutral-500 mb-2">No recurring transactions</p>
            <p className="text-sm text-neutral-400">
              Set up recurring transactions for bills, subscriptions, or regular income.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {recurring.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={cn(
                  'flex items-center gap-4 p-4 group',
                  item.active
                    ? 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                    : 'opacity-50 bg-neutral-50 dark:bg-neutral-800/30'
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    'p-3 rounded-xl',
                    item.type === 'INCOME'
                      ? 'bg-success-100 dark:bg-success-900/30'
                      : 'bg-neutral-100 dark:bg-neutral-800'
                  )}
                >
                  {item.type === 'INCOME' ? (
                    <TrendingUp className="w-5 h-5 text-success-600 dark:text-success-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                      {item.description || 'No description'}
                    </p>
                    <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                      {FREQUENCY_LABELS[item.frequency]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-neutral-500">
                    <span>{item.category?.name || 'Uncategorized'}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Next: {formatNextOccurrence(item.nextOccurrence)}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p
                    className={cn(
                      'font-semibold tabular-nums',
                      item.type === 'INCOME'
                        ? 'text-success-600 dark:text-success-400'
                        : 'text-neutral-900 dark:text-neutral-100'
                    )}
                  >
                    {item.type === 'INCOME' ? '+' : '-'}
                    {formatCurrency(item.amount, item.currency)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleSkip(item.id)}
                    disabled={!item.active}
                    title="Skip next occurrence"
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 disabled:opacity-50"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleToggle(item.id, item.active)}
                    title={item.active ? 'Pause' : 'Resume'}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                  >
                    {item.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg hover:bg-danger-50 dark:hover:bg-danger-900/20 text-neutral-500 hover:text-danger-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Recurring Modal */}
      <RecurringModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRecurring(null);
        }}
        recurring={editingRecurring}
        categories={categories ?? []}
      />
    </div>
  );
}

// Recurring Modal Component
function RecurringModal({
  isOpen,
  onClose,
  recurring,
  categories,
}: {
  isOpen: boolean;
  onClose: () => void;
  recurring: RecurringTransaction | null;
  categories: Category[];
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { loadCurrencies } = useCurrencyStore();

  const [type, setType] = useState<TransactionType>(recurring?.type ?? 'EXPENSE');
  const [amount, setAmount] = useState(recurring?.amount?.toString() ?? '');
  const [description, setDescription] = useState(recurring?.description ?? '');
  const [categoryId, setCategoryId] = useState(recurring?.category?.id ?? '');
  const [currency, setCurrency] = useState(recurring?.currency ?? user?.baseCurrency ?? 'USD');
  const [frequency, setFrequency] = useState<RecurringFrequency>(recurring?.frequency ?? 'MONTHLY');
  const [dayOfPeriod, setDayOfPeriod] = useState<number | undefined>(
    recurring?.dayOfPeriod ?? undefined
  );
  const [startDate, setStartDate] = useState(
    recurring?.startDate ?? new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(recurring?.endDate ?? '');

  // Load currencies on mount
  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (recurring) {
        setType(recurring.type);
        setAmount(recurring.amount.toString());
        setDescription(recurring.description ?? '');
        setCategoryId(recurring.category?.id ?? '');
        setCurrency(recurring.currency);
        setFrequency(recurring.frequency);
        setDayOfPeriod(recurring.dayOfPeriod ?? undefined);
        setStartDate(recurring.startDate);
        setEndDate(recurring.endDate ?? '');
      } else {
        setType('EXPENSE');
        setAmount('');
        setDescription('');
        setCategoryId('');
        setCurrency(user?.baseCurrency ?? 'USD');
        setFrequency('MONTHLY');
        setDayOfPeriod(undefined);
        setStartDate(new Date().toISOString().split('T')[0]);
        setEndDate('');
      }
    }
  }, [isOpen, recurring, user]);

  const createMutation = useMutation({
    mutationFn: recurringApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: RecurringTransactionRequest }) =>
      recurringApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: RecurringTransactionRequest = {
      type,
      amount: parseFloat(amount),
      currency,
      description: description || undefined,
      categoryId: categoryId || undefined,
      frequency,
      dayOfPeriod: dayOfPeriod,
      startDate,
      endDate: endDate || undefined,
    };

    if (recurring) {
      updateMutation.mutate({ id: recurring.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCategories = categories.filter((c) => c.type === type);
  const isLoading = createMutation.isPending || updateMutation.isPending;

  // Calculate preview of next 3 occurrences
  const getPreviewDates = () => {
    if (!startDate) return [];
    const dates: string[] = [];
    let current = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Start from today if start date is in past
    if (current < today) {
      current = today;
    }

    for (let i = 0; i < 3; i++) {
      dates.push(current.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
      switch (frequency) {
        case 'DAILY':
          current.setDate(current.getDate() + 1);
          break;
        case 'WEEKLY':
          current.setDate(current.getDate() + 7);
          break;
        case 'BIWEEKLY':
          current.setDate(current.getDate() + 14);
          break;
        case 'MONTHLY':
          current.setMonth(current.getMonth() + 1);
          break;
        case 'YEARLY':
          current.setFullYear(current.getFullYear() + 1);
          break;
      }
    }
    return dates;
  };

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
              {recurring ? 'Edit Recurring Transaction' : 'Add Recurring Transaction'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Type */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('EXPENSE')}
                className={cn(
                  'flex-1 py-2 rounded-xl font-medium transition-colors',
                  type === 'EXPENSE'
                    ? 'bg-danger-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                )}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType('INCOME')}
                className={cn(
                  'flex-1 py-2 rounded-xl font-medium transition-colors',
                  type === 'INCOME'
                    ? 'bg-success-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                )}
              >
                Income
              </button>
            </div>

            {/* Amount and Currency */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  placeholder="0.00"
                  required
                />
              </div>

              <CurrencySelector value={currency} onChange={setCurrency} label="Currency" />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                placeholder="e.g., Netflix subscription"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
              >
                <option value="">Select category</option>
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Frequency */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Frequency
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'YEARLY'] as RecurringFrequency[]).map(
                  (freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFrequency(freq)}
                      className={cn(
                        'py-2 px-3 rounded-xl text-sm font-medium transition-colors',
                        frequency === freq
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                      )}
                    >
                      {FREQUENCY_LABELS[freq]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Day of period for weekly */}
            {frequency === 'WEEKLY' && (
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Day of Week
                </label>
                <div className="flex gap-1">
                  {DAY_LABELS.map((day, index) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setDayOfPeriod(index + 1)}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
                        dayOfPeriod === index + 1
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Day of month for monthly */}
            {frequency === 'MONTHLY' && (
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Day of Month
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={dayOfPeriod ?? ''}
                  onChange={(e) =>
                    setDayOfPeriod(e.target.value ? parseInt(e.target.value) : undefined)
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                  placeholder="e.g., 15 (defaults to start date)"
                />
              </div>
            )}

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                required
              />
            </div>

            {/* End Date (optional) */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                End Date (optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
              />
            </div>

            {/* Preview */}
            <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800">
              <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-2">
                Next 3 occurrences:
              </p>
              <div className="flex flex-wrap gap-2">
                {getPreviewDates().map((date, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-1 rounded-lg bg-white dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300"
                  >
                    {date}
                  </span>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : recurring ? 'Save Changes' : 'Add Recurring Transaction'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
