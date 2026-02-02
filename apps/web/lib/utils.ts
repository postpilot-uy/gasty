import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Currency configuration for decimal places (ISO 4217)
const CURRENCY_DECIMALS: Record<string, number> = {
  CLP: 0,
  COP: 0,
  JPY: 0,
  KRW: 0,
  VND: 0,
  // Most currencies use 2 decimal places
};

export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  const decimals = CURRENCY_DECIMALS[currency] ?? 2;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    // Fallback for invalid currency codes
    return `${currency} ${amount.toFixed(decimals)}`;
  }
}

export function formatCurrencyCompact(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  if (Math.abs(amount) >= 1_000_000) {
    const formatted = formatCurrency(amount / 1_000_000, currency, locale);
    return formatted.replace(/[\d,.]+/, (match) => `${parseFloat(match).toFixed(1)}M`);
  }
  if (Math.abs(amount) >= 1_000) {
    const formatted = formatCurrency(amount / 1_000, currency, locale);
    return formatted.replace(/[\d,.]+/, (match) => `${parseFloat(match).toFixed(1)}K`);
  }
  return formatCurrency(amount, currency, locale);
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

export function getMonthName(date: Date, format: 'short' | 'long' = 'long'): string {
  return date.toLocaleDateString('en-US', { month: format, year: 'numeric' });
}
