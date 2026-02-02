'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useCurrencyStore } from '@/lib/stores/currency';
import type { Currency } from '@/lib/api/types';

interface CurrencySelectorProps {
  value: string;
  onChange: (currency: string) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  showLabel?: boolean;
}

export function CurrencySelector({
  value,
  onChange,
  disabled = false,
  className,
  label = 'Currency',
  showLabel = true,
}: CurrencySelectorProps) {
  const { currencies, loadCurrencies, isLoading } = useCurrencyStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);

  const selectedCurrency = currencies.find((c) => c.code === value);

  const handleSelect = (currency: Currency) => {
    onChange(currency.code);
    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      {showLabel && (
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
          {label}
        </label>
      )}

      <button
        type="button"
        disabled={disabled || isLoading}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between gap-2 px-3 py-2.5',
          'bg-white dark:bg-neutral-800/50',
          'border border-neutral-200 dark:border-neutral-700 rounded-xl',
          'text-left text-sm',
          'hover:border-primary-400 dark:hover:border-primary-500',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
          'transition-all duration-200',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <div className="flex items-center gap-2">
          {selectedCurrency ? (
            <>
              <span className="text-lg">{selectedCurrency.symbol}</span>
              <span className="font-medium">{selectedCurrency.code}</span>
              <span className="text-neutral-500 dark:text-neutral-400 hidden sm:inline">
                {selectedCurrency.name}
              </span>
            </>
          ) : (
            <span className="text-neutral-400">Select currency</span>
          )}
        </div>

        <svg
          className={cn(
            'w-4 h-4 text-neutral-400 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div
            className={cn(
              'absolute z-50 mt-1 w-full',
              'bg-white dark:bg-neutral-800',
              'border border-neutral-200 dark:border-neutral-700 rounded-xl',
              'shadow-lg',
              'max-h-60 overflow-y-auto',
              'animate-in fade-in-0 zoom-in-95 duration-200'
            )}
          >
            {currencies.map((currency) => (
              <button
                key={currency.code}
                type="button"
                onClick={() => handleSelect(currency)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm',
                  'hover:bg-neutral-50 dark:hover:bg-neutral-700/50',
                  'transition-colors duration-150',
                  currency.code === value && 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                )}
              >
                <span className="text-lg w-8">{currency.symbol}</span>
                <span className="font-medium">{currency.code}</span>
                <span className="text-neutral-500 dark:text-neutral-400 flex-1 truncate">
                  {currency.name}
                </span>
              </button>
            ))}

            {currencies.length === 0 && !isLoading && (
              <div className="px-3 py-4 text-center text-neutral-500 dark:text-neutral-400">
                No currencies available
              </div>
            )}

            {isLoading && (
              <div className="px-3 py-4 text-center text-neutral-500 dark:text-neutral-400">
                Loading currencies...
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
