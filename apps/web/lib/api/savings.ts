import { api } from './client';
import type {
  SavingsGoal,
  SavingsGoalRequest,
  SavingsGoalStatus,
  SavingsContributionRequest,
} from './types';

export const savingsApi = {
  list: (status?: SavingsGoalStatus) => {
    const searchParams = new URLSearchParams();
    if (status) searchParams.set('status', status);

    const query = searchParams.toString();
    return api.get<SavingsGoal[]>(`/api/savings-goals${query ? `?${query}` : ''}`);
  },

  get: (id: string) => api.get<SavingsGoal>(`/api/savings-goals/${id}`),

  create: (data: SavingsGoalRequest) =>
    api.post<SavingsGoal>('/api/savings-goals', data),

  update: (id: string, data: SavingsGoalRequest) =>
    api.put<SavingsGoal>(`/api/savings-goals/${id}`, data),

  contribute: (id: string, data: SavingsContributionRequest) =>
    api.post<SavingsGoal>(`/api/savings-goals/${id}/contribute`, data),

  withdraw: (id: string, data: SavingsContributionRequest) =>
    api.post<SavingsGoal>(`/api/savings-goals/${id}/withdraw`, data),

  cancel: (id: string) => api.post<void>(`/api/savings-goals/${id}/cancel`),

  delete: (id: string) => api.delete<void>(`/api/savings-goals/${id}`),
};
