/**
 * SubTopic Service (Frontend)
 * 
 * Handles all API calls related to sub-topics
 */

import api from './api';
import type {
  SubTopic,
  SubTopicListResponse,
  SubTopicResponse,
  CreateSubTopicData,
  UpdateSubTopicData,
} from '../types/subtopic.types';

// Re-export types for backward compatibility
export type {
  SubTopic,
  SubTopicListResponse,
  SubTopicResponse,
  CreateSubTopicData,
  UpdateSubTopicData,
};

/**
 * Fetch all sub-topics with optional filters
 */
export const fetchSubTopics = async (params?: {
  complexity?: 'basic' | 'intermediate' | 'advanced' | 'expert';
  search?: string;
  isActive?: boolean;
  limit?: number;
  skip?: number;
}): Promise<SubTopic[]> => {
  const response = await api.get<SubTopicListResponse>('/api/sub-topics', { params });
  return response.data.subTopics;
};

/**
 * Fetch all sub-topics for a specific topic
 * This queries through SkillMatrix entries to find all sub-topics associated with the topic
 */
export const fetchSubTopicsByTopic = async (topicId: string, params?: { isActive?: boolean; grade?: string }): Promise<SubTopic[]> => {
  const response = await api.get<{
    message: string;
    subTopics: SubTopic[];
    count: number;
  }>(`/api/topics/${topicId}/sub-topics`, { params });
  return response.data.subTopics;
};

/**
 * Bulk fetch sub-topics by slugs
 * This is the primary method for getting full sub-topic details from SkillMatrix references
 */
export const fetchSubTopicsBySlugs = async (slugs: string[]): Promise<SubTopic[]> => {
  if (!slugs || slugs.length === 0) {
    return [];
  }
  
  const response = await api.post<{
    message: string;
    subTopics: SubTopic[];
    count: number;
  }>('/api/sub-topics/by-slugs', { slugs });
  return response.data.subTopics;
};

/**
 * Fetch a single sub-topic by ID or slug
 */
export const fetchSubTopicById = async (idOrSlug: string): Promise<SubTopic> => {
  const response = await api.get<SubTopicResponse>(`/api/sub-topics/${idOrSlug}`);
  return response.data.subTopic;
};

/**
 * Create a new sub-topic
 */
export const createSubTopic = async (data: CreateSubTopicData): Promise<SubTopic> => {
  const response = await api.post<{ message: string; subTopic: SubTopic }>(
    '/api/sub-topics',
    data
  );
  return response.data.subTopic;
};

/**
 * Update an existing sub-topic
 */
export const updateSubTopic = async (id: string, data: UpdateSubTopicData): Promise<SubTopic> => {
  const response = await api.put<{ message: string; subTopic: SubTopic }>(
    `/api/sub-topics/${id}`,
    data
  );
  return response.data.subTopic;
};

/**
 * Delete a sub-topic (soft delete)
 */
export const deleteSubTopic = async (id: string): Promise<void> => {
  await api.delete(`/api/sub-topics/${id}`);
};

/**
 * Get prerequisites for a sub-topic
 */
export const fetchSubTopicPrerequisites = async (id: string): Promise<SubTopic[]> => {
  const response = await api.get<{
    message: string;
    prerequisites: SubTopic[];
    count: number;
  }>(`/api/sub-topics/${id}/prerequisites`);
  return response.data.prerequisites;
};

/**
 * Helper: Create a map of slugs to SubTopic objects
 */
export const createSubTopicMap = (subTopics: SubTopic[]): Map<string, SubTopic> => {
  const map = new Map<string, SubTopic>();
  subTopics.forEach(st => map.set(st.slug, st));
  return map;
};

/**
 * Helper: Get display color for complexity level
 */
export const getComplexityColor = (complexity: string): string => {
  switch (complexity) {
    case 'basic':
      return 'bg-green-100 text-green-700';
    case 'intermediate':
      return 'bg-yellow-100 text-yellow-700';
    case 'advanced':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

/**
 * Helper: Format prerequisites for display
 */
export const formatPrerequisites = (
  prerequisites: string[],
  subTopicMap: Map<string, SubTopic>
): string[] => {
  return prerequisites
    .map(slug => subTopicMap.get(slug)?.name || slug)
    .filter(Boolean);
};
