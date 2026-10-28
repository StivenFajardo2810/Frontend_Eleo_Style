import { apiClient } from './api.client';
import { DashboardResponse } from '../models/dashboard.model';

export const dashboardService = {
  async getDashboardMetrics(): Promise<DashboardResponse> {
    const response = await apiClient.get<DashboardResponse>('/api/dashboard');
    return response.data;
  }
};
