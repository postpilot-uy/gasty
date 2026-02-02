import { api } from './client';
import type { MonthlyReport, AnnualReport } from './types';

export const reportsApi = {
  monthly: (params?: { month?: number; year?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.month !== undefined) searchParams.set('month', String(params.month));
    if (params?.year !== undefined) searchParams.set('year', String(params.year));

    const query = searchParams.toString();
    return api.get<MonthlyReport>(`/api/reports/monthly${query ? `?${query}` : ''}`);
  },

  annual: (year?: number) => {
    const searchParams = new URLSearchParams();
    if (year !== undefined) searchParams.set('year', String(year));

    const query = searchParams.toString();
    return api.get<AnnualReport>(`/api/reports/annual${query ? `?${query}` : ''}`);
  },
};
