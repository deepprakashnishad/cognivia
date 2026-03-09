/**
 * Learning Path Service
 * 
 * API calls for managing learning paths
 */

import api from './api';
import type { ApiResponse } from '../types/common.types';
import type { 
  Topic, 
  LearningPath, 
  CreateLearningPathPayload 
} from '../types/learningPath.types';

/**
 * Fetch all available topics
 */
export const fetchTopics = async (): Promise<Topic[]> => {
  const response = await api.get<any>('/api/topics');
  // API returns { message, topics, meta } structure
  return response.data.topics || [];
};

/**
 * Fetch all learning paths
 */
export const fetchLearningPaths = async (): Promise<LearningPath[]> => {
  const response = await api.get<ApiResponse<LearningPath[]>>('/api/learning-path');
  return response.data.data || [];
};

/**
 * Fetch a single learning path by ID
 */
export const fetchLearningPathById = async (id: string): Promise<LearningPath> => {
  const response = await api.get<ApiResponse<LearningPath>>(`/api/learning-path/${id}`);
  if (!response.data.data) {
    throw new Error('Learning path not found');
  }
  return response.data.data;
};

/**
 * Create a new learning path
 */
export const createLearningPath = async (
  payload: CreateLearningPathPayload
): Promise<LearningPath> => {
  const response = await api.post<ApiResponse<LearningPath>>(
    '/api/learning-path/create',
    payload
  );
  if (!response.data.data) {
    throw new Error('Failed to create learning path');
  }
  return response.data.data;
};

/**
 * Update an existing learning path
 */
export const updateLearningPath = async (
  id: string,
  payload: Partial<CreateLearningPathPayload>
): Promise<LearningPath> => {
  const response = await api.put<ApiResponse<LearningPath>>(
    `/api/learning-path/${id}`,
    payload
  );
  if (!response.data.data) {
    throw new Error('Failed to update learning path');
  }
  return response.data.data;
};

/**
 * Delete a learning path
 */
export const deleteLearningPath = async (id: string): Promise<void> => {
  await api.delete(`/api/learning-path/${id}`);
};
