/**
 * API Endpoint Paths
 * 
 * Centralized definition of all API endpoints.
 * All paths are relative to API_BASE_URL defined in config.ts
 * 
 * Usage:
 *   import { AUTH_ENDPOINTS } from '@/constants/apiPaths';
 *   const url = AUTH_ENDPOINTS.LOGIN; // '/api/auth/login'
 */

/**
 * Authentication Endpoints
 */
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login/email',
  REGISTER: '/api/auth/signup/email',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  VERIFY_EMAIL: '/api/auth/verify-email',
  FORGOT_PASSWORD: '/api/auth/forgot-password',
  RESET_PASSWORD: '/api/auth/reset-password',
  CHANGE_PASSWORD: '/api/auth/change-password',
  ME: '/api/auth/me', // Get current user info
} as const;

/**
 * Question Management Endpoints
 */
export const QUESTION_ENDPOINTS = {
  // AI Generation
  GENERATE: '/api/question/generate',
  
  // Manual Creation (Educators/Admins)
  CREATE: '/api/question/create',
  
  // List Questions (with filters)
  LIST: '/api/questions',
  
  // Single Question Operations
  GET: (id: string) => `/api/question/${id}`,
  UPDATE: (id: string) => `/api/question/${id}`,
  DELETE: (id: string) => `/api/question/${id}`,
  
  // Status Management
  ACTIVATE: (id: string) => `/api/question/${id}/activate`,
  DEACTIVATE: (id: string) => `/api/question/${id}/deactivate`,
} as const;

/**
 * Student Endpoints
 */
export const STUDENT_ENDPOINTS = {
  PROFILE: '/api/student/profile',
  UPDATE_PROFILE: '/api/student/profile',
  DASHBOARD: '/api/student/dashboard',
  TOPIC_SKILLS: '/api/student/topic-skills',
  TOPIC_SKILL: (topicId: string) => `/api/student/topic-skills/${topicId}`,
} as const;

/**
 * Answer/Attempt Endpoints
 */
export const ANSWER_ENDPOINTS = {
  SUBMIT: '/api/answer/submit',
  LIST: '/api/answers',
  GET: (id: string) => `/api/answer/${id}`,
  HISTORY: (questionId: string) => `/api/answer/history/${questionId}`,
} as const;

/**
 * Assessment Endpoints
 */
export const ASSESSMENT_ENDPOINTS = {
  CREATE: '/api/assessment/create',
  LIST: '/api/assessments',
  GET: (id: string) => `/api/assessment/${id}`,
  UPDATE: (id: string) => `/api/assessment/${id}`,
  DELETE: (id: string) => `/api/assessment/${id}`,
  START: (id: string) => `/api/assessment/${id}/start`,
  SUBMIT: (id: string) => `/api/assessment/${id}/submit`,
} as const;

/**
 * Topic/Domain Endpoints
 */
export const DOMAIN_ENDPOINTS = {
  LIST_DOMAINS: '/api/domains',
  LIST_TOPICS: '/api/topics',
  TOPICS_BY_DOMAIN: (domainId: string) => `/api/domains/${domainId}/topics`,
} as const;

/**
 * Educator Endpoints
 */
export const EDUCATOR_ENDPOINTS = {
  PROFILE: '/api/educator/profile',
  STUDENTS: '/api/educator/students',
  STUDENT_DETAIL: (studentId: string) => `/api/educator/students/${studentId}`,
  ANALYTICS: '/api/educator/analytics',
} as const;

/**
 * Admin Endpoints
 */
export const ADMIN_ENDPOINTS = {
  USERS: '/api/admin/users',
  USER: (userId: string) => `/api/admin/users/${userId}`,
  STATISTICS: '/api/admin/statistics',
  SYSTEM_CONFIG: '/api/admin/config',
} as const;

/**
 * Upload/Media Endpoints
 */
export const MEDIA_ENDPOINTS = {
  UPLOAD_IMAGE: '/api/media/upload/image',
  UPLOAD_FILE: '/api/media/upload/file',
  DELETE: (fileId: string) => `/api/media/${fileId}`,
} as const;

/**
 * Notification Endpoints
 */
export const NOTIFICATION_ENDPOINTS = {
  LIST: '/api/notifications',
  MARK_READ: (id: string) => `/api/notifications/${id}/read`,
  MARK_ALL_READ: '/api/notifications/read-all',
  DELETE: (id: string) => `/api/notifications/${id}`,
} as const;

/**
 * Helper function to build query string from params
 * 
 * @example
 * buildQueryString({ page: 1, limit: 10, status: 'active' })
 * // Returns: '?page=1&limit=10&status=active'
 */
export const buildQueryString = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Helper to build list endpoint with filters
 * 
 * @example
 * buildListUrl(QUESTION_ENDPOINTS.LIST, { page: 1, status: 'active' })
 * // Returns: '/api/questions?page=1&status=active'
 */
export const buildListUrl = (baseUrl: string, filters?: Record<string, any>): string => {
  if (!filters || Object.keys(filters).length === 0) {
    return baseUrl;
  }
  return `${baseUrl}${buildQueryString(filters)}`;
};
