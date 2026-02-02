'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { transactionsApi } from '@/lib/api/transactions';
import { categoriesApi } from '@/lib/api/categories';
import { formatCurrency, cn } from '@/lib/utils';
import { LimitReachedModal } from '@/components/usage';
import { ApiError } from '@/lib/api/client';
import { CurrencySelector } from '@/components/currency/CurrencySelector';
import { useCurrencyStore } from '@/lib/stores/currency';
import { useAuthStore } from '@/lib/stores/auth';
import type { Transaction, TransactionType, TransactionRequest, Category } from '@/lib/api/types';

// Limit info for the modal
interface LimitInfo {
  used: number;
  limit: number;
}

export default function TransactionsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Limit modal state
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [limitInfo, setLimitInfo] = useState<LimitInfo>({ used: 0, limit: 0 });

  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions', page, typeFilter],
    queryFn: () => transactionsApi.list({
      page,
      size: 10,
      type: typeFilter || undefined,
    }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: transactionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const filteredTransactions = transactions?.content.filter(t =>
    !search || t.description?.toLowerCase().includes(search.toLowerCase()) ||
    t.category?.name.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Transactions
          </h1>
          <p className="text-neutral-500">
            {transactions?.totalElements ?? 0} total transactions
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity self-start"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white focus:border-transparent outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setTypeFilter('')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors',
              typeFilter === ''
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            All
          </button>
          <button
            onClick={() => setTypeFilter('INCOME')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2',
              typeFilter === 'INCOME'
                ? 'bg-success-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <TrendingUp className="w-4 h-4" />
            Income
          </button>
          <button
            onClick={() => setTypeFilter('EXPENSE')}
            className={cn(
              'px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2',
              typeFilter === 'EXPENSE'
                ? 'bg-danger-600 text-white'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <TrendingDown className="w-4 h-4" />
            Expenses
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-neutral-500">Loading...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-neutral-500">
            No transactions found
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {filteredTransactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center gap-4 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 group"
              >
                {/* Icon */}
                <div className={cn(
                  'p-3 rounded-xl',
                  transaction.type === 'INCOME'
                    ? 'bg-success-100 dark:bg-success-900/30'
                    : 'bg-neutral-100 dark:bg-neutral-800'
                )}>
                  {transaction.type === 'INCOME' ? (
                    <TrendingUp className="w-5 h-5 text-success-600 dark:text-success-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                    {transaction.description || 'No description'}
                  </p>
                  <p className="text-sm text-neutral-500">
                    {transaction.category?.name || 'Uncategorized'} · {new Date(transaction.date).toLocaleDateString()}
                  </p>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p className={cn(
                    'font-semibold tabular-nums',
                    transaction.type === 'INCOME'
                      ? 'text-success-600 dark:text-success-400'
                      : 'text-neutral-900 dark:text-neutral-100'
                  )}>
                    {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount, transaction.currency)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(transaction)}
                    className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(transaction.id)}
                    className="p-2 rounded-lg hover:bg-danger-50 dark:hover:bg-danger-900/20 text-neutral-500 hover:text-danger-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {transactions && transactions.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-neutral-100 dark:border-neutral-800">
            <p className="text-sm text-neutral-500">
              Page {transactions.number + 1} of {transactions.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={transactions.first}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={transactions.last}
                className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-50 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        transaction={editingTransaction}
        categories={categories ?? []}
        onLimitReached={(info) => {
          setLimitInfo(info);
          setIsLimitModalOpen(true);
        }}
      />

      {/* Limit Reached Modal */}
      <LimitReachedModal
        isOpen={isLimitModalOpen}
        onClose={() => setIsLimitModalOpen(false)}
        resourceName="Transactions"
        used={limitInfo.used}
        limit={limitInfo.limit}
      />
    </div>
  );
}

// Transaction Modal Component
function TransactionModal({
  isOpen,
  onClose,
  transaction,
  categories,
  onLimitReached,
}: {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  categories: Category[];
  onLimitReached: (info: LimitInfo) => void;
}) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { loadCurrencies } = useCurrencyStore();

  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'EXPENSE');
  const [amount, setAmount] = useState(transaction?.amount?.toString() ?? '');
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [categoryId, setCategoryId] = useState(transaction?.category?.id ?? '');
  const [date, setDate] = useState(transaction?.date ?? new Date().toISOString().split('T')[0]);
  const [currency, setCurrency] = useState(transaction?.currency ?? user?.baseCurrency ?? 'USD');

  // Load currencies on mount
  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);

  // Reset currency when modal opens with a transaction
  useEffect(() => {
    if (transaction) {
      setCurrency(transaction.currency);
    } else if (user) {
      setCurrency(user.baseCurrency);
    }
  }, [transaction, user]);

  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      onClose();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 402) {
        const match = error.message.match(/\((\d+)\/(\d+)\)/);
        const used = match ? parseInt(match[1], 10) : 50;
        const limit = match ? parseInt(match[2], 10) : 50;
        onLimitReached({ used, limit });
        onClose();
        return;
      }
      console.error('Transaction creation failed:', error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TransactionRequest }) =>
      transactionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: TransactionRequest = {
      type,
      amount: parseFloat(amount),
      currency,
      description: description || undefined,
      categoryId: categoryId || undefined,
      date,
    };

    if (transaction) {
      updateMutation.mutate({ id: transaction.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCategories = categories.filter(c => c.type === type);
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
              {transaction ? 'Edit Transaction' : 'Add Transaction'}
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

              <CurrencySelector
                value={currency}
                onChange={setCurrency}
                label="Currency"
              />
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
                placeholder="What was this for?"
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

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                required
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : transaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
