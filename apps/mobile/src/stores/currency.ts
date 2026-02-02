import { create } from 'zustand';
import { currenciesApi, userPreferencesApi } from '../api/currencies';
import type { Currency, UserPreferences, UserPreferencesRequest } from '../api/types';

interface CurrencyState {
  currencies: Currency[];
  isLoading: boolean;
  error: string | null;
  preferences: UserPreferences | null;

  loadCurrencies: () => Promise<void>;
  loadPreferences: () => Promise<void>;
  updatePreferences: (data: UserPreferencesRequest) => Promise<boolean>;
  getCurrency: (code: string) => Currency | undefined;
  formatAmount: (amount: number, currencyCode?: string) => string;
  getEffectiveDisplayCurrency: () => string;
}

// Currency configuration for decimal places
const CURRENCY_DECIMALS: Record<string, number> = {
  CLP: 0,
  COP: 0,
  JPY: 0,
  KRW: 0,
  VND: 0,
};

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currencies: [],
  isLoading: false,
  error: null,
  preferences: null,

  loadCurrencies: async () => {
    const { currencies } = get();
    if (currencies.length > 0) return;

    set({ isLoading: true, error: null });
    try {
      const data = await currenciesApi.list();
      set({ currencies: data, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load currencies',
        isLoading: false,
      });
    }
  },

  loadPreferences: async () => {
    try {
      const prefs = await userPreferencesApi.get();
      set({ preferences: prefs });
    } catch {
      // Silently fail
    }
  },

  updatePreferences: async (data: UserPreferencesRequest) => {
    try {
      const prefs = await userPreferencesApi.update(data);
      set({ preferences: prefs });
      return true;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update preferences',
      });
      return false;
    }
  },

  getCurrency: (code: string) => {
    const { currencies } = get();
    return currencies.find((c) => c.code === code);
  },

  formatAmount: (amount: number, currencyCode?: string) => {
    const { preferences, getCurrency } = get();
    const code = currencyCode || preferences?.displayCurrency || preferences?.baseCurrency || 'USD';
    const currency = getCurrency(code);
    const locale = preferences?.locale || 'en-US';
    const decimals = currency?.decimalPlaces ?? CURRENCY_DECIMALS[code] ?? 2;

    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(amount);
    } catch {
      const symbol = currency?.symbol || '$';
      return `${symbol}${amount.toFixed(decimals)}`;
    }
  },

  getEffectiveDisplayCurrency: () => {
    const { preferences } = get();
    return preferences?.displayCurrency || preferences?.baseCurrency || 'USD';
  },
}));
