/**
 * API Service - Axios Instance & Interceptors
 * 
 * Centralized axios instance with request/response interceptors
 * for authentication, error handling, and logging.
 */

import axios, { AxiosError } from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_TIMEOUT, STORAGE_KEYS } from '../constants/config';
import type { ApiResponse } from '../types/common.types';

/**
 * Create axios instance with default configuration
 */
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Adds authentication token to requests
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get auth token from localStorage
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
        params: config.params,
      });
    }
    
    return config;
  },
  (error: AxiosError) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles common response patterns and errors
 */
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }
    
    return response;
  },
  (error: AxiosError<ApiResponse>) => {
    // Extract error message
    const errorMessage = error.response?.data?.error || 
                         error.response?.data?.message || 
                         error.message || 
                         'An unexpected error occurred';
    
    // Handle different error status codes
    if (error.response) {
      const { status } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - Clear auth data and redirect to login
          console.error('🔒 Unauthorized - Redirecting to login');
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER_DATA);
          
          // Only redirect if not already on login page
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          break;
          
        case 403:
          // Forbidden - User doesn't have permission
          console.error('🚫 Forbidden - Access denied');
          break;
          
        case 404:
          // Not Found
          console.error('🔍 Not Found:', error.config?.url);
          break;
          
        case 422:
          // Validation Error
          console.error('📋 Validation Error:', error.response.data.errors);
          break;
          
        case 500:
          // Server Error
          console.error('💥 Server Error');
          break;
          
        default:
          console.error(`⚠️ Error ${status}:`, errorMessage);
      }
    } else if (error.request) {
      // Request made but no response received (network error)
      console.error('🌐 Network Error - No response from server');
    } else {
      // Something else happened
      console.error('❌ Error:', errorMessage);
    }
    
    // Log full error in development
    if (import.meta.env.DEV) {
      console.error('Full Error:', error);
    }
    
    return Promise.reject(error);
  }
);

/**
 * Generic GET request
 */
export const get = <T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api.get<T>(url, config);
};

/**
 * Generic POST request
 */
export const post = <T = any, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api.post<T>(url, data, config);
};

/**
 * Generic PUT request
 */
export const put = <T = any, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api.put<T>(url, data, config);
};

/**
 * Generic PATCH request
 */
export const patch = <T = any, D = any>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api.patch<T>(url, data, config);
};

/**
 * Generic DELETE request
 */
export const del = <T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return api.delete<T>(url, config);
};

/**
 * Upload file with progress tracking
 */
export const uploadFile = <T = any>(
  url: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<AxiosResponse<T>> => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post<T>(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
};

/**
 * Set auth token (used after login)
 */
export const setAuthToken = (token: string): void => {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
};

/**
 * Clear auth token (used on logout)
 */
export const clearAuthToken = (): void => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER_DATA);
};

/**
 * Get current auth token
 */
export const getAuthToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

// Export axios instance as default
export default api;
