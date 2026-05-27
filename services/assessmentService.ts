/**
 * Assessment Service
 *
 * Plain function-based service for managing assessments/interviews.
 * Backend handles all Gemini AI integration for question generation and evaluation.
 * Questions are delivered one-by-one, with backend maintaining session state.
 */

import { apiClient } from './apiClient';
import type { InterviewSession, EvaluationFeedback } from '../types';

export interface StartAssessmentData {
  competencyId: string;
  roleTitle: string;
}

export interface StartAssessmentResponse {
  sessionId: string;
  question: string;
  questionNumber: number;
  totalQuestions: number;
  hasMore: boolean;
}

export interface SubmitAnswerData {
  answer: string;
}

export interface SubmitAnswerResponse {
  question?: string; // Next question if hasMore is true
  questionNumber?: number;
  totalQuestions: number;
  hasMore: boolean;
  feedback?: EvaluationFeedback[]; // All feedback if assessment is complete
  summary?: string;
}

export interface AssessmentStatusResponse {
  currentQuestionNumber: number;
  totalQuestions: number;
  isComplete: boolean;
}

/**
 * Start a new assessment
 * Backend generates first question using Gemini AI
 */
export const startAssessment = async (
  data: StartAssessmentData
): Promise<StartAssessmentResponse> => {
  const response = await apiClient.post<StartAssessmentResponse>(
    '/assessments/start',
    data
  );
  return response;
};

/**
 * Submit an answer and get next question or final feedback
 * Backend saves answer, evaluates if complete, returns next question or results
 */
export const submitAnswer = async (
  sessionId: string,
  data: SubmitAnswerData
): Promise<SubmitAnswerResponse> => {
  const response = await apiClient.post<SubmitAnswerResponse>(
    `/assessments/${sessionId}/answer`,
    data
  );
  return response;
};

/**
 * Get current status of an assessment session
 */
export const getAssessmentStatus = async (
  sessionId: string
): Promise<AssessmentStatusResponse> => {
  const response = await apiClient.get<AssessmentStatusResponse>(
    `/assessments/${sessionId}/status`
  );
  return response;
};

/**
 * Get assessment history for the current user
 * Admins can optionally filter by userId (backend handles permissions)
 */
export const getAssessmentHistory = async (userId?: string): Promise<InterviewSession[]> => {
  const queryParams = userId ? { userId } : undefined;
  const response = await apiClient.get<{ sessions: InterviewSession[] }>(
    '/assessments/history',
    queryParams
  );
  return response.sessions;
};

/**
 * Get a single completed assessment by ID
 */
export const getAssessmentById = async (sessionId: string): Promise<InterviewSession> => {
  const response = await apiClient.get<{ session: InterviewSession }>(
    `/assessments/${sessionId}`
  );
  return response.session;
};

/**
 * Delete an assessment
 */
export const deleteAssessment = async (sessionId: string): Promise<void> => {
  await apiClient.delete<{ success: boolean }>(`/assessments/${sessionId}`);
};
