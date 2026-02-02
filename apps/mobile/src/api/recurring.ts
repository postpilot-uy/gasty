import { api } from './client';
import type { RecurringTransaction, RecurringTransactionRequest } from './types';

export const recurringApi = {
  list: (params?: { active?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.active !== undefined) searchParams.set('active', String(params.active));

    const query = searchParams.toString();
    return api.get<RecurringTransaction[]>(`/api/recurring-transactions${query ? `?${query}` : ''}`);
  },

  get: (id: string) => api.get<RecurringTransaction>(`/api/recurring-transactions/${id}`),

  create: (data: RecurringTransactionRequest) =>
    api.post<RecurringTransaction>('/api/recurring-transactions', data),

  update: (id: string, data: RecurringTransactionRequest) =>
    api.put<RecurringTransaction>(`/api/recurring-transactions/${id}`, data),

  delete: (id: string) => api.delete<void>(`/api/recurring-transactions/${id}`),

  skip: (id: string) => api.post<RecurringTransaction>(`/api/recurring-transactions/${id}/skip`, {}),

  toggle: (id: string, active: boolean) =>
    api.patch<RecurringTransaction>(`/api/recurring-transactions/${id}/toggle?active=${active}`, {}),
};
