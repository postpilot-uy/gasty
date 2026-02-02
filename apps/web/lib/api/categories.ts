import { api } from './client';
import type { Category, CategoryRequest, TransactionType } from './types';

export const categoriesApi = {
  list: (type?: TransactionType) => {
    const query = type ? `?type=${type}` : '';
    return api.get<Category[]>(`/api/categories${query}`);
  },

  get: (id: string) => api.get<Category>(`/api/categories/${id}`),

  create: (data: CategoryRequest) => api.post<Category>('/api/categories', data),

  update: (id: string, data: CategoryRequest) =>
    api.put<Category>(`/api/categories/${id}`, data),

  delete: (id: string) => api.delete<void>(`/api/categories/${id}`),
};
