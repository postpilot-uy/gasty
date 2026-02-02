import { api } from './client';
import type { UsageSummary, TierLimits } from './types';

export const usageApi = {
  /**
   * Get current usage summary
   */
  getSummary: () => api.get<UsageSummary>('/api/usage'),

  /**
   * Get limits for current tier
   */
  getLimits: () => api.get<TierLimits>('/api/usage/limits'),
};
