/**
 * Authentication Service
 * 
 * Handles all authentication-related API calls
 */

import { AUTH_ENDPOINTS } from '../constants/apiPaths';
import { post, setAuthToken, clearAuthToken } from './api';
import { STORAGE_KEYS } from '../constants/config';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  UserData,
} from '../types/auth.types';
import type { ApiResponse } from '../types/common.types';

/**
 * Login user
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await post<LoginResponse>(AUTH_ENDPOINTS.LOGIN, credentials);
    
    // Store token and user data
    if (response.data.token) {
      setAuthToken(response.data.token);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

/**
 * Register new user
 */
export const register = async (data: RegisterRequest): Promise<RegisterResponse> => {
  try {
    const response = await post<RegisterResponse>(AUTH_ENDPOINTS.REGISTER, data);
    return response.data;
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
};

/**
 * Logout user
 */
export const logout = async (): Promise<void> => {
  try {
    await post(AUTH_ENDPOINTS.LOGOUT);
  } catch (error) {
    console.error('Logout failed:', error);
  } finally {
    // Clear auth data regardless of API call success
    clearAuthToken();
  }
};

/**
 * Get current user data
 */
export const getCurrentUser = async (): Promise<UserData> => {
  try {
    const response = await post<UserData>(AUTH_ENDPOINTS.ME);
    
    // Update stored user data
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
    
    return response.data;
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    throw error;
  }
};

/**
 * Forgot password - Send reset email
 */
export const forgotPassword = async (data: ForgotPasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await post<ApiResponse>(AUTH_ENDPOINTS.FORGOT_PASSWORD, data);
    return response.data;
  } catch (error) {
    console.error('Forgot password failed:', error);
    throw error;
  }
};

/**
 * Reset password with token
 */
export const resetPassword = async (data: ResetPasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await post<ApiResponse>(AUTH_ENDPOINTS.RESET_PASSWORD, data);
    return response.data;
  } catch (error) {
    console.error('Reset password failed:', error);
    throw error;
  }
};

/**
 * Change password (authenticated user)
 */
export const changePassword = async (data: ChangePasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await post<ApiResponse>(AUTH_ENDPOINTS.CHANGE_PASSWORD, data);
    return response.data;
  } catch (error) {
    console.error('Change password failed:', error);
    throw error;
  }
};

/**
 * Verify email with token
 */
export const verifyEmail = async (token: string): Promise<ApiResponse> => {
  try {
    const response = await post<ApiResponse>(AUTH_ENDPOINTS.VERIFY_EMAIL, { token });
    return response.data;
  } catch (error) {
    console.error('Email verification failed:', error);
    throw error;
  }
};

/**
 * Get stored user data from localStorage
 */
export const getStoredUser = (): UserData | null => {
  try {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Failed to parse stored user data:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Get user role from stored data
 */
export const getUserRole = (): 'student' | 'educator' | 'admin' | null => {
  const user = getStoredUser();
  return user?.role || null;
};
