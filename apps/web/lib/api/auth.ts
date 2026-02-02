import { api } from './client';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './types';

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', data, { skipAuth: true }),

  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', data, { skipAuth: true }),

  refresh: (refreshToken: string) =>
    api.post<AuthResponse>('/api/auth/refresh', { refreshToken }, { skipAuth: true }),

  me: () => api.get<User>('/api/auth/me'),

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },
};
