import { api } from './client';
import type { Currency, ConversionResponse, UserPreferences, UserPreferencesRequest } from './types';

export const currenciesApi = {
  list: () => api.get<Currency[]>('/api/currencies'),

  get: (code: string) => api.get<Currency>(`/api/currencies/${code}`),

  convert: (params: { from: string; to: string; amount: number; date?: string }) => {
    const query = new URLSearchParams({
      from: params.from,
      to: params.to,
      amount: params.amount.toString(),
      ...(params.date && { date: params.date }),
    });
    return api.get<ConversionResponse>(`/api/exchange-rates/convert?${query}`);
  },

  getRate: (params: { from: string; to: string; date?: string }) => {
    const query = new URLSearchParams({
      from: params.from,
      to: params.to,
      ...(params.date && { date: params.date }),
    });
    return api.get<ConversionResponse>(`/api/exchange-rates/rate?${query}`);
  },
};

export const userPreferencesApi = {
  get: () => api.get<UserPreferences>('/api/users/me/preferences'),

  update: (data: UserPreferencesRequest) =>
    api.put<UserPreferences>('/api/users/me/preferences', data),
};
