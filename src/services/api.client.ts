import axios, { AxiosError } from 'axios';
import { ErrorResponse } from '../models/common.model';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eleo_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorResponse>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('eleo_token');
      localStorage.removeItem('eleo_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error: unknown, fallbackMessage = 'Ocurrió un error inesperado'): string {
  if (axios.isAxiosError(error)) {
    const errorData = error.response?.data as ErrorResponse | undefined;
    if (errorData?.message) {
      return errorData.message;
    }
    if (errorData?.errors && Object.keys(errorData.errors).length > 0) {
      return Object.values(errorData.errors).join(', ');
    }
    if (error.message) {
      return error.message;
    }
  }
  return fallbackMessage;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError(error)) {
    const errorData = error.response?.data as ErrorResponse | undefined;
    if (errorData?.errors) {
      return errorData.errors;
    }
  }
  return {};
}
