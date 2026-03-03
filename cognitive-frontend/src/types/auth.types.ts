/**
 * TypeScript Type Definitions - Authentication
 * 
 * Type definitions for authentication-related data structures
 */

import type { GradeCode } from '../constants/grading';

/**
 * User Roles
 */
export type UserRole = 'student' | 'educator' | 'admin';

/**
 * Login Request Payload
 */
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Login Response
 */
export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserData;
}

/**
 * Register Request Payload
 */
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  role: UserRole;
  grade?: GradeCode; // Required for students — must be a valid grade code (e.g. 'GRADE_6')
}

/**
 * Register Response
 */
export interface RegisterResponse {
  success: boolean;
  message: string;
  user: UserData;
}

/**
 * User Data
 */
export interface UserData {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Role-specific data
  studentProfile?: StudentProfile;
  educatorProfile?: EducatorProfile;
}

/**
 * Student Profile
 */
export interface StudentProfile {
  id: string;
  userId: string;
  grade: GradeCode;
  dateOfBirth?: string;
  schoolName?: string;
  parentEmail?: string;
  profilePicture?: string;
}

/**
 * Educator Profile
 */
export interface EducatorProfile {
  id: string;
  userId: string;
  subjects: string[];
  yearsOfExperience?: number;
  qualification?: string;
  bio?: string;
  profilePicture?: string;
}

/**
 * Auth State (for Context/Redux)
 */
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserData | null;
  token: string | null;
  error: string | null;
}

/**
 * Forgot Password Request
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * Reset Password Request
 */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Change Password Request
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Auth Token Payload (decoded JWT)
 */
export interface AuthTokenPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  iat: number; // Issued at
  exp: number; // Expiration
}
