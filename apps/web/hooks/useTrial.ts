'use client';

import { useState, useEffect, useCallback } from 'react';
import { trialApi } from '@/lib/api/trial';
import type { TrialStatus } from '@/lib/api/types';

interface UseTrialReturn {
  trialStatus: TrialStatus | null;
  isLoading: boolean;
  error: string | null;
  startTrial: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useTrial(): UseTrialReturn {
  const [trialStatus, setTrialStatus] = useState<TrialStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTrialStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const status = await trialApi.getStatus();
      setTrialStatus(status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trial status');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startTrial = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      const status = await trialApi.start();
      setTrialStatus(status);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start trial');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrialStatus();
  }, [loadTrialStatus]);

  return {
    trialStatus,
    isLoading,
    error,
    startTrial,
    refresh: loadTrialStatus,
  };
}
