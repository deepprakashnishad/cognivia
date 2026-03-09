/**
 * Topic Service
 * 
 * Handles all API calls related to topics and skill matrix
 */

import api from './api';
import type { SubTopic } from '../types/subtopic.types';

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  domain: string[];
  grades?: string[];
  isActive: boolean;
  difficultyRange?: {
    min: number;
    max: number;
  };
  gradeRange?: {
    min: number;
    max: number;
  };
  displayOrder?: number;
  tags?: string[];
  iconUrl?: string;
  colorCode?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface SkillMatrix {
  id: string;
  topicId: string;
  grade: string;
  gradeOrder: number;
  stage: 'SCHOOL' | 'UNDERGRAD' | 'POSTGRAD' | 'PROFESSIONAL';
  board?: string;
  subTopics: SubTopic[]; // Now populated with full SubTopic objects
  learningOutcomes?: string[];
  assessmentCriteria?: string[];
  isActive: boolean;
  reviewStatus?: string;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TopicListResponse {
  message: string;
  topics: Topic[];
  meta: {
    total: number;
    limit: number;
    skip: number;
    count: number;
  };
}

export interface SkillMatrixResponse {
  message: string;
  topic: {
    id: string;
    name: string;
    slug: string;
  };
  skillMatrix: SkillMatrix[];
  count: number;
}

export interface CreateTopicData {
  name: string;
  description: string;
  domain: string[];
  grades?: string[];
  difficultyRange?: {
    min: number;
    max: number;
  };
  gradeRange?: {
    min: number;
    max: number;
  };
  tags?: string[];
  iconUrl?: string;
  colorCode?: string;
}

export interface UpdateTopicData extends Partial<CreateTopicData> {
  isActive?: boolean;
  displayOrder?: number;
}

/**
 * Fetch all topics with optional filters
 */
export const fetchTopics = async (params?: {
  domain?: string;
  isActive?: boolean;
  search?: string;
  limit?: number;
  skip?: number;
}): Promise<Topic[]> => {
  const response = await api.get<TopicListResponse>('/api/topics', { params });
  return response.data.topics;
};

/**
 * Fetch a single topic by ID or slug
 */
export const fetchTopicById = async (id: string): Promise<Topic> => {
  const response = await api.get<{ message: string; topic: Topic }>(`/api/topics/${id}`);
  return response.data.topic;
};

/**
 * Create a new topic
 */
export const createTopic = async (data: CreateTopicData): Promise<Topic> => {
  const response = await api.post<{ message: string; topic: Topic }>('/api/topics', data);
  return response.data.topic;
};

/**
 * Update an existing topic
 */
export const updateTopic = async (id: string, data: UpdateTopicData): Promise<Topic> => {
  const response = await api.put<{ message: string; topic: Topic }>(`/api/topics/${id}`, data);
  return response.data.topic;
};

/**
 * Delete a topic
 */
export const deleteTopic = async (id: string): Promise<void> => {
  await api.delete(`/api/topics/${id}`);
};

/**
 * Fetch skill matrix for a topic (all grades)
 */
export const fetchSkillMatrix = async (topicId: string): Promise<SkillMatrix[]> => {
  const response = await api.get<SkillMatrixResponse>(`/api/topics/${topicId}/skills`);
  return response.data.skillMatrix;
};

/**
 * Fetch skill matrix for a topic at a specific grade
 */
export const fetchSkillMatrixByGrade = async (
  topicId: string,
  grade: string
): Promise<SkillMatrix> => {
  const response = await api.get<{ message: string; topic: any; skillMatrix: SkillMatrix }>(
    `/api/topics/${topicId}/skills/${grade}`
  );
  return response.data.skillMatrix;
};

/**
 * Generate AI-based skill matrix for a topic using curriculum generation API
 */
export const generateSkillMatrix = async (
  topicSlug: string, 
  grades?: string[], 
  regenerate: boolean = false
): Promise<any> => {
  const response = await api.post(
    '/api/admin/curriculum/generate',
    {
      topicSlug,
      grades: grades || [],
      regenerate
    }
  );
  return response.data;
};

/**
 * Regenerate curriculum for an existing skill matrix
 */
export const regenerateSkillMatrix = async (skillMatrixId: string): Promise<any> => {
  const response = await api.post(
    '/api/admin/curriculum/regenerate',
    {
      skillMatrixId
    }
  );
  return response.data;
};

export interface CreateSkillMatrixData {
  grade: string;
  gradeOrder: number;
  stage: 'SCHOOL' | 'UNDERGRAD' | 'POSTGRAD' | 'PROFESSIONAL';
  board?: string;
  subTopics: string[] | SubTopic[]; // Accept slugs (for write) or full objects (for read)
  learningObjectives?: string[];
  prerequisites?: Array<{ grade: string; subTopic: string }>;
  difficultyRange?: { min: number; max: number };
  boards?: string[];
  estimatedHours?: number;
  bloomLevels?: string[];
  realWorldApplications?: string[];
  commonMisconceptions?: string[];
}

export interface UpdateSkillMatrixData extends Partial<CreateSkillMatrixData> {
  isActive?: boolean;
}

/**
 * Create a new skill matrix entry for a topic
 */
export const createSkillMatrix = async (
  topicId: string,
  data: CreateSkillMatrixData
): Promise<SkillMatrix> => {
  const response = await api.post<{ message: string; skillMatrix: SkillMatrix }>(
    `/api/topics/${topicId}/skills`,
    data
  );
  return response.data.skillMatrix;
};

/**
 * Update a skill matrix entry
 */
export const updateSkillMatrix = async (
  topicId: string,
  grade: string,
  data: UpdateSkillMatrixData
): Promise<SkillMatrix> => {
  const response = await api.put<{ message: string; skillMatrix: SkillMatrix }>(
    `/api/topics/${topicId}/skills/${grade}`,
    data
  );
  return response.data.skillMatrix;
};

/**
 * Delete a skill matrix entry (soft delete)
 */
export const deleteSkillMatrix = async (topicId: string, grade: string): Promise<void> => {
  await api.delete(`/api/topics/${topicId}/skills/${grade}`);
};
