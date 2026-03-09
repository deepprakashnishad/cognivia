/**
 * SubTopic Types
 * 
 * Shared type definitions for sub-topics
 */

export interface SubTopic {
  id: string;
  slug: string;
  name: string;
  description: string;
  complexity: 'basic' | 'intermediate' | 'advanced' | 'expert';
  keywords: string[];
  prerequisites: string[]; // Array of SubTopic slugs
  estimatedHours: number;
  learningOutcomes: string[];
  examples: string[];
  commonMisconceptions: string[];
  resources: string[];
  isActive: boolean;
  metadata: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubTopicListResponse {
  message: string;
  subTopics: SubTopic[];
  meta: {
    total: number;
    limit: number;
    skip: number;
    count: number;
  };
}

export interface SubTopicResponse {
  message: string;
  subTopic: SubTopic;
  topic?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface CreateSubTopicData {
  name: string;
  description: string;
  complexity?: 'basic' | 'intermediate' | 'advanced' | 'expert';
  keywords?: string[];
  prerequisites?: string[];
  estimatedHours?: number;
  learningOutcomes?: string[];
  examples?: string[];
  commonMisconceptions?: string[];
  resources?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateSubTopicData extends Partial<CreateSubTopicData> {
  isActive?: boolean;
}
