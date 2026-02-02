import { api } from './client';
import type {
  Page,
  Transaction,
  TransactionRequest,
  TransactionSummary,
  TransactionType,
} from './types';

export const transactionsApi = {
  list: (params?: {
    type?: TransactionType;
    page?: number;
    size?: number;
    startDate?: string;
    endDate?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set('type', params.type);
    if (params?.page !== undefined) searchParams.set('page', String(params.page));
    if (params?.size !== undefined) searchParams.set('size', String(params.size));
    if (params?.startDate) searchParams.set('startDate', params.startDate);
    if (params?.endDate) searchParams.set('endDate', params.endDate);

    const query = searchParams.toString();
    return api.get<Page<Transaction>>(`/api/transactions${query ? `?${query}` : ''}`);
  },

  get: (id: string) => api.get<Transaction>(`/api/transactions/${id}`),

  create: (data: TransactionRequest) => api.post<Transaction>('/api/transactions', data),

  update: (id: string, data: TransactionRequest) =>
    api.put<Transaction>(`/api/transactions/${id}`, data),

  delete: (id: string) => api.delete<void>(`/api/transactions/${id}`),

  summary: (params?: { month?: number; year?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.month !== undefined) searchParams.set('month', String(params.month));
    if (params?.year !== undefined) searchParams.set('year', String(params.year));

    const query = searchParams.toString();
    return api.get<TransactionSummary>(`/api/transactions/summary${query ? `?${query}` : ''}`);
  },
};
