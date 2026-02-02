import { api } from './client';
import type { Budget, BudgetRequest } from './types';

export const budgetsApi = {
  list: () => api.get<Budget[]>('/api/budgets'),

  get: (id: string) => api.get<Budget>(`/api/budgets/${id}`),

  create: (data: BudgetRequest) => api.post<Budget>('/api/budgets', data),

  update: (id: string, data: BudgetRequest) =>
    api.put<Budget>(`/api/budgets/${id}`, data),

  delete: (id: string) => api.delete<void>(`/api/budgets/${id}`),
};
