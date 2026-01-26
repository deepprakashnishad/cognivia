/**
 * Application Configuration
 * 
 * Loads environment variables and provides typed access to configuration values.
 * All environment-specific settings should be defined here.
 */

/**
 * Backend API Base URL
 * Loaded from VITE_API_URL environment variable
 * @default 'http://localhost:1337'
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1337';

/**
 * API Request Timeout (milliseconds)
 * @default 10000 (10 seconds)
 */
export const API_TIMEOUT = 10000;

/**
 * Local Storage Keys
 * Centralized storage keys to avoid typos and ensure consistency
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'cognivia_auth_token',
  USER_DATA: 'cognivia_user_data',
  THEME: 'cognivia_theme',
  LANGUAGE: 'cognivia_language',
} as const;

/**
 * Application Environment
 */
export const APP_ENV = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE,
} as const;

/**
 * Feature Flags
 * Enable/disable features based on environment or configuration
 */
export const FEATURES = {
  enableDarkMode: true,
  enableNotifications: true,
  enableAnalytics: false, // Disable in development
} as const;

/**
 * Pagination Defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

/**
 * Validation Rules
 */
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\d\s\-\+\(\)]+$/,
} as const;

/**
 * Date/Time Formats
 */
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  DISPLAY_WITH_TIME: 'MMM DD, YYYY HH:mm',
  ISO: 'YYYY-MM-DD',
  TIME: 'HH:mm',
} as const;
