'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';
import { reportsApi } from '@/lib/api/reports';
import { formatCurrency, cn } from '@/lib/utils';
import { FeatureGate } from '@/components/premium/feature-gate';
import type { MonthlyReport, AnnualReport } from '@/lib/api/types';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function ReportsPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Reports
          </h1>
          <p className="text-neutral-500">
            Detailed financial insights and analytics
          </p>
        </div>
      </div>

      <FeatureGate
        feature="Advanced Reports"
        description="Get detailed monthly and annual reports with comparisons, trends, and spending breakdowns."
      >
        <ReportsContent />
      </FeatureGate>
    </div>
  );
}

function ReportsContent() {
  const [reportType, setReportType] = useState<'monthly' | 'annual'>('monthly');
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const { data: monthlyReport, isLoading: monthlyLoading } = useQuery({
    queryKey: ['monthly-report', selectedMonth, selectedYear],
    queryFn: () => reportsApi.monthly({ month: selectedMonth, year: selectedYear }),
    enabled: reportType === 'monthly',
  });

  const { data: annualReport, isLoading: annualLoading } = useQuery({
    queryKey: ['annual-report', selectedYear],
    queryFn: () => reportsApi.annual(selectedYear),
    enabled: reportType === 'annual',
  });

  const isLoading = reportType === 'monthly' ? monthlyLoading : annualLoading;

  const handlePrevious = () => {
    if (reportType === 'monthly') {
      if (selectedMonth === 1) {
        setSelectedMonth(12);
        setSelectedYear(y => y - 1);
      } else {
        setSelectedMonth(m => m - 1);
      }
    } else {
      setSelectedYear(y => y - 1);
    }
  };

  const handleNext = () => {
    const canGoNext = reportType === 'monthly'
      ? selectedYear < now.getFullYear() || selectedMonth < now.getMonth() + 1
      : selectedYear < now.getFullYear();

    if (canGoNext) {
      if (reportType === 'monthly') {
        if (selectedMonth === 12) {
          setSelectedMonth(1);
          setSelectedYear(y => y + 1);
        } else {
          setSelectedMonth(m => m + 1);
        }
      } else {
        setSelectedYear(y => y + 1);
      }
    }
  };

  const canGoNext = reportType === 'monthly'
    ? selectedYear < now.getFullYear() || selectedMonth < now.getMonth() + 1
    : selectedYear < now.getFullYear();

  return (
    <>
      {/* Report Type Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setReportType('monthly')}
          className={cn(
            'px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2',
            reportType === 'monthly'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          <Calendar className="w-4 h-4" />
          Monthly
        </button>
        <button
          onClick={() => setReportType('annual')}
          className={cn(
            'px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2',
            reportType === 'annual'
              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          <BarChart3 className="w-4 h-4" />
          Annual
        </button>
      </div>

      {/* Period Selector */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handlePrevious}
          className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 min-w-[180px] text-center">
          {reportType === 'monthly'
            ? `${monthNames[selectedMonth - 1]} ${selectedYear}`
            : selectedYear
          }
        </div>
        <button
          onClick={handleNext}
          disabled={!canGoNext}
          className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-neutral-500">Loading report...</div>
      ) : reportType === 'monthly' && monthlyReport ? (
        <MonthlyReportView report={monthlyReport} />
      ) : reportType === 'annual' && annualReport ? (
        <AnnualReportView report={annualReport} />
      ) : (
        <div className="p-8 text-center text-neutral-500">No data available</div>
      )}
    </>
  );
}

function MonthlyReportView({ report }: { report: MonthlyReport }) {
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-success-100 dark:bg-success-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-success-600 dark:text-success-400" />
            </div>
            <span className="text-sm text-neutral-500">Income</span>
          </div>
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {formatCurrency(report.totalIncome)}
          </p>
          {report.previousMonth && (
            <p className={cn(
              'text-sm mt-1',
              report.previousMonth.incomeChangePercent >= 0
                ? 'text-success-600 dark:text-success-400'
                : 'text-danger-600 dark:text-danger-400'
            )}>
              {report.previousMonth.incomeChangePercent >= 0 ? '+' : ''}
              {report.previousMonth.incomeChangePercent.toFixed(1)}% vs last month
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-danger-100 dark:bg-danger-900/30 rounded-lg">
              <TrendingDown className="w-5 h-5 text-danger-600 dark:text-danger-400" />
            </div>
            <span className="text-sm text-neutral-500">Expenses</span>
          </div>
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {formatCurrency(report.totalExpenses)}
          </p>
          {report.previousMonth && (
            <p className={cn(
              'text-sm mt-1',
              report.previousMonth.expensesChangePercent <= 0
                ? 'text-success-600 dark:text-success-400'
                : 'text-danger-600 dark:text-danger-400'
            )}>
              {report.previousMonth.expensesChangePercent >= 0 ? '+' : ''}
              {report.previousMonth.expensesChangePercent.toFixed(1)}% vs last month
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <PiggyBank className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <span className="text-sm text-neutral-500">Net Savings</span>
          </div>
          <p className={cn(
            'text-2xl font-bold',
            report.netSavings >= 0
              ? 'text-success-600 dark:text-success-400'
              : 'text-danger-600 dark:text-danger-400'
          )}>
            {report.netSavings >= 0 ? '+' : ''}{formatCurrency(report.netSavings)}
          </p>
          {report.previousMonth && (
            <p className={cn(
              'text-sm mt-1',
              report.previousMonth.savingsChangePercent >= 0
                ? 'text-success-600 dark:text-success-400'
                : 'text-danger-600 dark:text-danger-400'
            )}>
              {report.previousMonth.savingsChangePercent >= 0 ? '+' : ''}
              {report.previousMonth.savingsChangePercent.toFixed(1)}% vs last month
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              <BarChart3 className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
            </div>
            <span className="text-sm text-neutral-500">Savings Rate</span>
          </div>
          <p className={cn(
            'text-2xl font-bold',
            report.savingsRate >= 20
              ? 'text-success-600 dark:text-success-400'
              : report.savingsRate >= 0
                ? 'text-warning-600 dark:text-warning-400'
                : 'text-danger-600 dark:text-danger-400'
          )}>
            {report.savingsRate.toFixed(1)}%
          </p>
          <p className="text-sm text-neutral-500 mt-1">
            {report.savingsRate >= 20 ? 'Great!' : report.savingsRate >= 10 ? 'Good' : 'Needs improvement'}
          </p>
        </motion.div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenses by Category */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
            Expenses by Category
          </h3>
          {report.expensesByCategory.length === 0 ? (
            <p className="text-neutral-500 text-center py-4">No expenses this month</p>
          ) : (
            <div className="space-y-3">
              {report.expensesByCategory.map((cat, index) => (
                <div key={cat.categoryId || index} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {cat.categoryName}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-neutral-500">
                          {formatCurrency(cat.amount)}
                        </span>
                        {cat.overBudget && (
                          <AlertTriangle className="w-4 h-4 text-danger-500" />
                        )}
                      </div>
                    </div>
                    <div className="h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          cat.overBudget ? 'bg-danger-500' : 'bg-primary-500'
                        )}
                        style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-neutral-500 w-12 text-right">
                    {cat.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Income by Category */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
            Income by Category
          </h3>
          {report.incomeByCategory.length === 0 ? (
            <p className="text-neutral-500 text-center py-4">No income this month</p>
          ) : (
            <div className="space-y-3">
              {report.incomeByCategory.map((cat, index) => (
                <div key={cat.categoryId || index} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {cat.categoryName}
                      </span>
                      <span className="text-sm text-neutral-500">
                        {formatCurrency(cat.amount)}
                      </span>
                    </div>
                    <div className="h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-success-500"
                        style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-neutral-500 w-12 text-right">
                    {cat.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Daily Trends */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
      >
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
          Daily Spending
        </h3>
        <div className="h-48 flex items-end gap-1">
          {report.dailyTrends.map((day) => {
            const maxExpense = Math.max(...report.dailyTrends.map(d => d.expenses));
            const height = maxExpense > 0 ? (day.expenses / maxExpense) * 100 : 0;
            return (
              <div
                key={day.day}
                className="flex-1 group relative"
              >
                <div
                  className="bg-primary-200 dark:bg-primary-800 rounded-t hover:bg-primary-300 dark:hover:bg-primary-700 transition-colors"
                  style={{ height: `${Math.max(height, 2)}%` }}
                />
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-neutral-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  Day {day.day}: {formatCurrency(day.expenses)}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-2 text-xs text-neutral-500">
          <span>1</span>
          <span>{report.dailyTrends.length}</span>
        </div>
      </motion.div>
    </div>
  );
}

function AnnualReportView({ report }: { report: AnnualReport }) {
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-success-100 dark:bg-success-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-success-600 dark:text-success-400" />
            </div>
            <span className="text-sm text-neutral-500">Total Income</span>
          </div>
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {formatCurrency(report.totalIncome)}
          </p>
          <p className="text-sm text-neutral-500 mt-1">
            Avg: {formatCurrency(report.averageMonthlyIncome)}/mo
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-danger-100 dark:bg-danger-900/30 rounded-lg">
              <TrendingDown className="w-5 h-5 text-danger-600 dark:text-danger-400" />
            </div>
            <span className="text-sm text-neutral-500">Total Expenses</span>
          </div>
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            {formatCurrency(report.totalExpenses)}
          </p>
          <p className="text-sm text-neutral-500 mt-1">
            Avg: {formatCurrency(report.averageMonthlyExpenses)}/mo
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <PiggyBank className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <span className="text-sm text-neutral-500">Net Savings</span>
          </div>
          <p className={cn(
            'text-2xl font-bold',
            report.netSavings >= 0
              ? 'text-success-600 dark:text-success-400'
              : 'text-danger-600 dark:text-danger-400'
          )}>
            {report.netSavings >= 0 ? '+' : ''}{formatCurrency(report.netSavings)}
          </p>
          {report.previousYear && (
            <p className={cn(
              'text-sm mt-1',
              report.previousYear.savingsChangePercent >= 0
                ? 'text-success-600 dark:text-success-400'
                : 'text-danger-600 dark:text-danger-400'
            )}>
              {report.previousYear.savingsChangePercent >= 0 ? '+' : ''}
              {report.previousYear.savingsChangePercent.toFixed(1)}% vs last year
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              <BarChart3 className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
            </div>
            <span className="text-sm text-neutral-500">Savings Rate</span>
          </div>
          <p className={cn(
            'text-2xl font-bold',
            report.savingsRate >= 20
              ? 'text-success-600 dark:text-success-400'
              : report.savingsRate >= 0
                ? 'text-warning-600 dark:text-warning-400'
                : 'text-danger-600 dark:text-danger-400'
          )}>
            {report.savingsRate.toFixed(1)}%
          </p>
          <p className="text-sm text-neutral-500 mt-1">
            Annual average
          </p>
        </motion.div>
      </div>

      {/* Monthly Breakdown Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
      >
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
          Monthly Breakdown
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800">
                <th className="text-left py-2 text-sm font-medium text-neutral-500">Month</th>
                <th className="text-right py-2 text-sm font-medium text-neutral-500">Income</th>
                <th className="text-right py-2 text-sm font-medium text-neutral-500">Expenses</th>
                <th className="text-right py-2 text-sm font-medium text-neutral-500">Savings</th>
              </tr>
            </thead>
            <tbody>
              {report.monthlyBreakdown.map((month) => (
                <tr key={month.month} className="border-b border-neutral-100 dark:border-neutral-800">
                  <td className="py-3 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {month.monthName}
                  </td>
                  <td className="py-3 text-sm text-right text-success-600 dark:text-success-400">
                    {formatCurrency(month.income)}
                  </td>
                  <td className="py-3 text-sm text-right text-danger-600 dark:text-danger-400">
                    {formatCurrency(month.expenses)}
                  </td>
                  <td className={cn(
                    'py-3 text-sm text-right font-medium',
                    month.netSavings >= 0
                      ? 'text-success-600 dark:text-success-400'
                      : 'text-danger-600 dark:text-danger-400'
                  )}>
                    {month.netSavings >= 0 ? '+' : ''}{formatCurrency(month.netSavings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Top Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Expense Categories */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
            Top Expense Categories
          </h3>
          {report.topExpenseCategories.length === 0 ? (
            <p className="text-neutral-500 text-center py-4">No expenses this year</p>
          ) : (
            <div className="space-y-3">
              {report.topExpenseCategories.slice(0, 5).map((cat, index) => (
                <div key={cat.categoryId || index} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {cat.categoryName}
                      </span>
                      <span className="text-sm text-neutral-500">
                        {formatCurrency(cat.amount)}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-neutral-500">
                    {cat.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Top Income Categories */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5"
        >
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
            Top Income Categories
          </h3>
          {report.topIncomeCategories.length === 0 ? (
            <p className="text-neutral-500 text-center py-4">No income this year</p>
          ) : (
            <div className="space-y-3">
              {report.topIncomeCategories.slice(0, 5).map((cat, index) => (
                <div key={cat.categoryId || index} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center text-xs font-bold text-success-600 dark:text-success-400">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {cat.categoryName}
                      </span>
                      <span className="text-sm text-neutral-500">
                        {formatCurrency(cat.amount)}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-neutral-500">
                    {cat.percentage.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
