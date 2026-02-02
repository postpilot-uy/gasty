import { api } from './client';

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: 'PREMIUM' | 'PRO';
  price: number;
  billingCycle: 'month' | 'year';
  annual: boolean;
  features: string[];
}

export interface CreateSubscriptionResponse {
  subscriptionId: string;
  approvalUrl: string;
}

export interface Subscription {
  id: string;
  plan: string;
  planDisplayName: string;
  tier: 'FREE' | 'PREMIUM' | 'PRO';
  price: number;
  billingCycle: string;
  status: 'PENDING' | 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'SUSPENDED';
  startDate: string | null;
  endDate: string | null;
  cancelledAt: string | null;
  active: boolean;
}

export const subscriptionsApi = {
  getPlans: () => api.get<SubscriptionPlan[]>('/api/subscriptions/plans'),

  create: (plan: string) =>
    api.post<CreateSubscriptionResponse>('/api/subscriptions/create', { plan }),

  activate: (subscriptionId: string) =>
    api.post<Subscription>(`/api/subscriptions/activate?subscriptionId=${subscriptionId}`),

  getCurrent: () => api.get<Subscription>('/api/subscriptions/current'),

  cancel: () => api.post<void>('/api/subscriptions/cancel'),
};
