/**
 * Question Service (Frontend)
 * 
 * Handles all API calls related to questions
 */

import api from './api';
import type {
  Question,
  QuestionListResponse,
  QuestionResponse,
  CreateQuestionData,
  UpdateQuestionData,
} from '../types/question.types';

// Re-export types for backward compatibility
export type {
  Question,
  QuestionListResponse,
  QuestionResponse,
  CreateQuestionData,
  UpdateQuestionData,
};

/**
 * Fetch all questions with optional filters and pagination
 */
export const fetchQuestions = async (params?: {
  domain?: string;
  topics?: string;
  topicId?: string;
  grade?: string | number;
  subTopic?: string;
  difficultyMin?: number;
  difficultyMax?: number;
  type?: string;
  status?: string;
  visibility?: string;
  createdBy?: string;
  page?: number;
  limit?: number;
}): Promise<QuestionListResponse> => {
  const response = await api.get<QuestionListResponse>('/api/questions', { params });
  return response.data;
};

/**
 * Fetch a single question by ID
 */
export const fetchQuestionById = async (id: string): Promise<Question> => {
  const response = await api.get<QuestionResponse>(`/api/question/${id}`);
  return response.data.question;
};

/**
 * Create a new question
 */
export const createQuestion = async (data: CreateQuestionData): Promise<Question> => {
  const response = await api.post<{ message: string; question: Question }>(
    '/api/question/create',
    data
  );
  return response.data.question;
};

/**
 * Update an existing question
 */
export const updateQuestion = async (id: string, data: UpdateQuestionData): Promise<Question> => {
  const response = await api.put<{ message: string; question: Question }>(
    `/api/question/${id}`,
    data
  );
  return response.data.question;
};

/**
 * Delete a question
 */
export const deleteQuestion = async (id: string): Promise<void> => {
  await api.delete(`/api/question/${id}`);
};

/**
 * Activate a question
 */
export const activateQuestion = async (id: string): Promise<Question> => {
  const response = await api.post<{ message: string; question: Question }>(
    `/api/question/${id}/activate`
  );
  return response.data.question;
};

/**
 * Deactivate a question
 */
export const deactivateQuestion = async (id: string): Promise<Question> => {
  const response = await api.post<{ message: string; question: Question }>(
    `/api/question/${id}/deactivate`
  );
  return response.data.question;
};

/**
 * Generate a question using AI
 */
export const generateQuestion = async (data: {
  topics: string[];
  domain: string;
  grade: number;
  expertise: string;
  questionType: string;
  assessmentType: string;
  language?: string;
}): Promise<Question> => {
  const response = await api.post<{ message: string; question: Question }>(
    '/api/question/generate',
    data
  );
  return response.data.question;
};
