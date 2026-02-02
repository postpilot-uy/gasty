import { api } from './client';
import type { TrialStatus } from './types';

export const trialApi = {
  /**
   * Start a 14-day Premium trial
   */
  start: () => api.post<TrialStatus>('/api/trial/start'),

  /**
   * Get current trial status
   */
  getStatus: () => api.get<TrialStatus>('/api/trial/status'),
};
