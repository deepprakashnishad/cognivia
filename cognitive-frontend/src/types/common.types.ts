/**
 * TypeScript Type Definitions - Common Types
 * 
 * Shared type definitions used across the application
 */

/**
 * API Response Wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

/**
 * Validation Error
 */
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

/**
 * Paginated Response
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

/**
 * Pagination Metadata
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Pagination Request Params
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Filter Params (generic)
 */
export interface FilterParams extends PaginationParams {
  search?: string;
  status?: string;
  [key: string]: any;
}

/**
 * Loading State
 */
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

/**
 * Select Option (for dropdowns)
 */
export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Toast/Notification
 */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

/**
 * File Upload
 */
export interface FileUpload {
  file: File;
  preview?: string;
  progress?: number;
  error?: string;
}

/**
 * Date Range
 */
export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

/**
 * Metadata (generic key-value pairs)
 */
export type Metadata = Record<string, any>;

/**
 * Theme Mode
 */
export type ThemeMode = 'light' | 'dark';

/**
 * Status Types
 */
export type Status = 'active' | 'inactive' | 'draft' | 'archived';

/**
 * Visibility Types
 */
export type Visibility = 'public' | 'private' | 'shared';
