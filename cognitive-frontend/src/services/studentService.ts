/**
 * Student Service
 * 
 * API service for student management operations
 */

import api from './api';
import type { LearningPath } from '../types/learningPath.types';

/**
 * Student interface
 */
export interface Student {
  id: string;
  userId: string;
  fullName: string;
  grade: string;
  dateOfBirth?: string;
  gender?: string;
  school?: string;
  board?: string;
  academicYear?: string;
  favoriteSubject?: string;
  learningPreferences?: string[];
  preferredLanguage?: string;
  status?: 'active' | 'inactive' | 'graduated' | 'transferred' | 'deleted';
  guardianContact?: {
    name?: string;
    email?: string;
    phone?: string;
    relation?: string;
  };
  emergencyContact?: {
    name?: string;
    phone?: string;
    relation?: string;
  };
  accommodations?: string[];
  interests?: string[];
  timezone?: string;
  avatarUrl?: string;
  bio?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Student Learning Path Assignment
 */
export interface StudentLearningPathAssignment extends LearningPath {
  assignmentId: string;
  assignedAt: string;
  progress: number;
  status: 'active' | 'inactive' | 'completed';
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Paginated students response
 */
export interface PaginatedStudentsResponse {
  data: Student[];
  pagination: PaginationMeta;
}

/**
 * Fetch all students (for admin/educator)
 */
export const fetchStudents = async (params?: {
  search?: string;
  grade?: string;
  status?: string;
  school?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedStudentsResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params?.search) queryParams.append('search', params.search);
  if (params?.grade) queryParams.append('grade', params.grade);
  if (params?.status) queryParams.append('status', params.status);
  if (params?.school) queryParams.append('school', params.school);
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  
  const queryString = queryParams.toString();
  const url = `/api/students${queryString ? `?${queryString}` : ''}`;
  
  const response = await api.get<{ 
    success: boolean; 
    data: Student[]; 
    pagination: PaginationMeta 
  }>(url);
  
  return {
    data: response.data.data,
    pagination: response.data.pagination,
  };
};

/**
 * Fetch available grades (for filter dropdown)
 */
export const fetchAvailableGrades = async (): Promise<string[]> => {
  const response = await api.get<{ success: boolean; data: string[] }>(
    '/api/students/filters/grades'
  );
  return response.data.data;
};

/**
 * Fetch available schools (for filter dropdown)
 */
export const fetchAvailableSchools = async (): Promise<string[]> => {
  const response = await api.get<{ success: boolean; data: string[] }>(
    '/api/students/filters/schools'
  );
  return response.data.data;
};

/**
 * Get learning paths assigned to a specific student
 */
export const fetchStudentLearningPaths = async (
  studentId: string
): Promise<StudentLearningPathAssignment[]> => {
  const response = await api.get<{ 
    success: boolean; 
    data: StudentLearningPathAssignment[] 
  }>(`/api/students/${studentId}/learning-paths`);
  
  return response.data.data;
};

/**
 * Assign a learning path to a student
 */
export const assignLearningPathToStudent = async (
  studentId: string,
  learningPathId: string
): Promise<void> => {
  await api.post(`/api/students/${studentId}/learning-paths`, {
    learningPathId
  });
};

/**
 * Remove/deactivate a learning path from a student
 */
export const removeLearningPathFromStudent = async (
  studentId: string,
  assignmentId: string
): Promise<void> => {
  await api.delete(`/api/students/${studentId}/learning-paths/${assignmentId}`);
};

/**
 * Fetch a specific student by ID
 */
export const fetchStudentById = async (id: string): Promise<Student> => {
  const response = await api.get<{ success: boolean; data: Student }>(
    `/api/students/${id}`
  );
  return response.data.data;
};

/**
 * Update a student
 */
export const updateStudent = async (
  id: string,
  updates: Partial<Student>
): Promise<Student> => {
  const response = await api.put<{ success: boolean; data: Student }>(
    `/api/students/${id}`,
    updates
  );
  return response.data.data;
};

/**
 * Soft delete a student (sets status to 'deleted')
 */
export const deleteStudent = async (id: string): Promise<void> => {
  await api.delete(`/api/students/${id}`);
};

/**
 * Reset student password
 */
export const resetStudentPassword = async (
  id: string,
  newPassword: string
): Promise<void> => {
  await api.post(`/api/students/${id}/reset-password`, {
    newPassword
  });
};

/**
 * Create a new student account (for admin/educator)
 */
export interface CreateStudentData {
  email: string;
  password: string;
  fullName: string;
  grade: string;
  dateOfBirth?: string;
  gender?: string;
  school?: string;
  board?: string;
  academicYear?: string;
  favoriteSubject?: string;
  preferredLanguage?: string;
  guardianContact?: {
    name?: string;
    email?: string;
    phone?: string;
    relation?: string;
  };
  emergencyContact?: {
    name?: string;
    phone?: string;
    relation?: string;
  };
}

export const createStudent = async (data: CreateStudentData): Promise<Student> => {
  const response = await api.post<{ success: boolean; data: Student }>(
    '/api/students',
    data
  );
  return response.data.data;
};
