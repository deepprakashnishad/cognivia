/**
 * Frontend Route Paths
 * 
 * Centralized definition of all frontend routes.
 * Use these constants instead of hardcoding paths to make refactoring easier.
 * 
 * Usage:
 *   import { ROUTES } from '@/constants/routes';
 *   navigate(ROUTES.LOGIN);
 *   <Link to={ROUTES.DASHBOARD}>Dashboard</Link>
 */

/**
 * Public Routes (No authentication required)
 */
export const PUBLIC_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
} as const;

/**
 * Student Routes
 */
export const STUDENT_ROUTES = {
  DASHBOARD: '/student/dashboard',
  PROFILE: '/student/profile',
  
  // Topics
  TOPICS: '/student/topics',
  TOPIC_DETAIL: (id: string) => `/student/topics/${id}`,
  
  // Questions
  QUESTIONS: '/student/questions',
  GENERATE_QUESTION: '/student/questions/generate',
  QUESTION_DETAIL: (id: string) => `/student/questions/${id}`,
  ATTEMPT_QUESTION: (id: string) => `/student/questions/${id}/attempt`,
  
  // Assessments
  ASSESSMENTS: '/student/assessments',
  ASSESSMENT_DETAIL: (id: string) => `/student/assessments/${id}`,
  TAKE_ASSESSMENT: (id: string) => `/student/assessments/${id}/take`,
  
  // Progress & History
  PROGRESS: '/student/progress',
  HISTORY: '/student/history',
  TOPIC_PROGRESS: (topicId: string) => `/student/progress/topic/${topicId}`,
} as const;

/**
 * Educator Routes
 */
export const EDUCATOR_ROUTES = {
  DASHBOARD: '/educator/dashboard',
  PROFILE: '/educator/profile',
  
  // Question Management
  QUESTIONS: '/educator/questions',
  CREATE_QUESTION: '/educator/questions/create',
  GENERATE_QUESTION: '/educator/questions/generate',
  EDIT_QUESTION: (id: string) => `/educator/questions/${id}/edit`,
  QUESTION_DETAIL: (id: string) => `/educator/questions/${id}`,
  
  // Student Management
  STUDENTS: '/educator/students',
  STUDENT_DETAIL: (id: string) => `/educator/students/${id}`,
  
  // Assessment Management
  ASSESSMENTS: '/educator/assessments',
  CREATE_ASSESSMENT: '/educator/assessments/create',
  EDIT_ASSESSMENT: (id: string) => `/educator/assessments/${id}/edit`,
  ASSESSMENT_DETAIL: (id: string) => `/educator/assessments/${id}`,
  
  // Analytics
  ANALYTICS: '/educator/analytics',
} as const;

/**
 * Admin Routes
 */
export const ADMIN_ROUTES = {
  DASHBOARD: '/admin/dashboard',
  
  // User Management
  USERS: '/admin/users',
  USER_DETAIL: (id: string) => `/admin/users/${id}`,
  CREATE_USER: '/admin/users/create',
  
  // Content Management
  QUESTIONS: '/admin/questions',
  ASSESSMENTS: '/admin/assessments',
  
  // System
  SETTINGS: '/admin/settings',
  STATISTICS: '/admin/statistics',
  LOGS: '/admin/logs',
} as const;

/**
 * Common Routes (Accessible to all authenticated users)
 */
export const COMMON_ROUTES = {
  SETTINGS: '/settings',
  CHANGE_PASSWORD: '/settings/change-password',
  NOTIFICATIONS: '/notifications',
  HELP: '/help',
  ABOUT: '/about',
} as const;

/**
 * Error Routes
 */
export const ERROR_ROUTES = {
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
} as const;

/**
 * All Routes Combined
 */
export const ROUTES = {
  ...PUBLIC_ROUTES,
  STUDENT: STUDENT_ROUTES,
  EDUCATOR: EDUCATOR_ROUTES,
  ADMIN: ADMIN_ROUTES,
  COMMON: COMMON_ROUTES,
  ERROR: ERROR_ROUTES,
} as const;

/**
 * Route Groups for Authorization
 */
export const ROUTE_GROUPS = {
  PUBLIC: Object.values(PUBLIC_ROUTES),
  STUDENT: Object.values(STUDENT_ROUTES).map(r => typeof r === 'function' ? r(':id') : r),
  EDUCATOR: Object.values(EDUCATOR_ROUTES).map(r => typeof r === 'function' ? r(':id') : r),
  ADMIN: Object.values(ADMIN_ROUTES).map(r => typeof r === 'function' ? r(':id') : r),
  COMMON: Object.values(COMMON_ROUTES),
} as const;

/**
 * Helper to get default route based on user role
 */
export const getDefaultRouteForRole = (role: 'student' | 'educator' | 'admin'): string => {
  switch (role) {
    case 'student':
      return STUDENT_ROUTES.DASHBOARD;
    case 'educator':
      return EDUCATOR_ROUTES.DASHBOARD;
    case 'admin':
      return ADMIN_ROUTES.DASHBOARD;
    default:
      return PUBLIC_ROUTES.LOGIN;
  }
};

/**
 * Helper to check if a route requires authentication
 */
export const isPublicRoute = (path: string): boolean => {
  return Object.values(PUBLIC_ROUTES).includes(path as any) ||
         Object.values(ERROR_ROUTES).includes(path as any);
};

/**
 * Helper to check if user has access to a route based on role
 */
export const hasAccessToRoute = (path: string, userRole?: 'student' | 'educator' | 'admin'): boolean => {
  if (isPublicRoute(path)) return true;
  if (!userRole) return false;
  
  if (path.startsWith('/student')) return userRole === 'student';
  if (path.startsWith('/educator')) return userRole === 'educator';
  if (path.startsWith('/admin')) return userRole === 'admin';
  
  // Common routes accessible to all authenticated users
  return true;
};
