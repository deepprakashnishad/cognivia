/**
 * Question Types (Frontend)
 * 
 * Type definitions for questions
 */

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  problemStatement: string;
  context?: string;
  instructions?: string;
  mediaAttachments: MediaAttachment[];
  answerOptions: any;
  correctAnswer: any;
  alternativeAnswers: any[];
  answerValidationRules: any;
  assessmentIntent: any;
  evaluationRubric?: any;
  autoGradable: boolean;
  points: number;
  partialCreditAllowed: boolean;
  partialCreditRules: any;
  explanation?: string;
  hints: Hint[];
  solutionSteps: SolutionStep[];
  relatedConcepts: string[];
  topicId: string;
  secondaryTopicIds: string[];
  subTopics: string[];
  difficultyLevel: number;
  cognitiveComplexity?: CognitiveComplexity;
  targetGrade?: string;
  estimatedTime?: number;
  prerequisites: string[];
  resourcePolicy: ResourcePolicy;
  createdBy: string;
  source?: string;
  status: QuestionStatus;
  visibility: QuestionVisibility;
  version: number;
  parentQuestionId?: string;
  tags: string[];
  language: string;
  createdAt: number;
  updatedAt: number;
}

export type QuestionType =
  | 'multiple-choice'
  | 'multiple-select'
  | 'true-false'
  | 'short-answer'
  | 'essay'
  | 'numeric'
  | 'fill-blank'
  | 'matching'
  | 'ordering'
  | 'code'
  | 'scenario'
  | 'code-completion'
  | 'code-correction'
  | 'code-review'
  | 'system-design'
  | 'scenario-analysis'
  | 'debugging'
  | 'refactoring'
  | 'interactive';

export type QuestionStatus = 'draft' | 'review' | 'approved' | 'active' | 'retired' | 'flagged';

export type QuestionVisibility = 'private' | 'shared' | 'public';

export type CognitiveComplexity = 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';

export interface MediaAttachment {
  type: 'image' | 'video' | 'audio';
  url: string;
  alt?: string;
  caption?: string;
  duration?: number;
}

export interface Hint {
  level: number;
  text: string;
  pointsPenalty: number;
}

export interface SolutionStep {
  step: number;
  text: string;
}

export interface ResourcePolicy {
  allowCalculator: boolean;
  allowFormulas: boolean;
  allowInternet: boolean;
  allowAI: boolean;
  allowNotes: boolean;
  mustShowWork: boolean;
}

export interface QuestionListResponse {
  questions: Question[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface QuestionResponse {
  question: Question;
}

export interface CreateQuestionData {
  title: string;
  type: QuestionType;
  problemStatement: string;
  context?: string;
  instructions?: string;
  correctAnswer: any;
  topicId: string;
  difficultyLevel: number;
  status?: QuestionStatus;
  visibility?: QuestionVisibility;
  [key: string]: any;
}

export interface UpdateQuestionData {
  title?: string;
  problemStatement?: string;
  context?: string;
  instructions?: string;
  status?: QuestionStatus;
  visibility?: QuestionVisibility;
  [key: string]: any;
}
