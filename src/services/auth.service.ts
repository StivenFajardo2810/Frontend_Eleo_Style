import { apiClient } from './api.client';
import { AuthResponse, LoginRequest } from '../models/auth.model';
import { HealthResponse } from '../models/common.model';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
    return response.data;
  },

  async checkHealth(): Promise<HealthResponse> {
    const response = await apiClient.get<HealthResponse>('/api/health');
    return response.data;
  }
};
