/**
 * Learning Path Types
 */

export interface Topic {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  domain?: string | string[]; // Can be string or array
  isActive?: boolean;
  difficultyRange?: {
    min: number;
    max: number;
  };
  gradeRange?: {
    min: number;
    max: number;
  };
  relatedTopics?: string[];
  prerequisites?: string[];
  tags?: string[];
  displayOrder?: number;
  icon?: string;
  color?: string;
  scenarioCount?: number;
  lastScenarioAddedAt?: string | null;
  metadata?: {
    focusArea?: string;
    isTransferable?: boolean;
  };
  createdAt?: string;
  updatedAt?: string;
  // For backward compatibility
  subject?: string;
  grade?: string;
}

export interface LearningPathTopic {
  topicId: string;
  order: number;
  isOptional?: boolean;
}

// Populated topic from backend with join table data
export interface PopulatedTopic extends Topic {
  LearningPathTopic?: {
    order: number;
    isOptional?: boolean;
  };
}

export interface LearningPath {
  id?: string;
  name: string;
  subject: string;
  grade: string;
  description?: string;
  topics: PopulatedTopic[]; // Changed from LearningPathTopic[] to PopulatedTopic[]
  difficulty?: 'standard' | 'advanced' | 'expert';
  isDefault?: boolean;
  isActive?: boolean;
  userId?: string;
  stage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLearningPathPayload {
  name: string;
  subject: string;
  grade: string;
  description?: string;
  topicIds: string[]; // Array of topic IDs in order
  stage?: string;
  difficulty?: 'standard' | 'advanced' | 'expert';
  isDefault?: boolean;
}
