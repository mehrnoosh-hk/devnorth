/**
 * Competency Service
 *
 * Plain function-based service for managing competencies.
 * Handles CRUD operations for competencies via backend API.
 *
 * NOTE: Current user ID is automatically injected via the apiClient request interceptor
 * as the 'X-User-ID' header. No need to pass userId explicitly to any function.
 */

import { apiClient } from './apiClient';
import type { Competency, Category } from '../types';

export interface CreateCompetencyData {
  name: string;
  description: string;
  category: Category;
  weight?: number;
  keyBehaviors?: string[];
  questionCount?: number;
  prompt?: string;
}

export interface UpdateCompetencyData {
  name?: string;
  description?: string;
  category?: Category;
  weight?: number;
  keyBehaviors?: string[];
  questionCount?: number;
  prompt?: string;
}

/**
 * Get all competencies for the user's organization
 * Backend automatically filters by organizationId from JWT token
 */
export const getCompetencies = async (): Promise<Competency[]> => {
  const response = await apiClient.get<{ competencies: Competency[] }>('/competencies');
  return response.competencies;
};

/**
 * Get a single competency by ID
 */
export const getCompetencyById = async (id: string, userID: string): Promise<Competency> => {
  const response = await apiClient.get<{ competency: Competency }>(`/competencies/${id}`);
  return response.competency;
};

/**
 * Create a new competency (ADMIN only)
 */
export const createCompetency = async (data: CreateCompetencyData): Promise<Competency> => {
  const response = await apiClient.post<{ competency: Competency }>('/competencies', data);
  return response.competency;
};

/**
 * Update an existing competency (ADMIN only)
 */
export const updateCompetency = async (
  id: string,
  data: UpdateCompetencyData
): Promise<Competency> => {
  const response = await apiClient.put<{ competency: Competency }>(
    `/competencies/${id}`,
    data
  );
  return response.competency;
};

/**
 * Delete a competency (ADMIN only)
 */
export const deleteCompetency = async (id: string): Promise<void> => {
  await apiClient.delete<{ success: boolean }>(`/competencies/${id}`);
};
