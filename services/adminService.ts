/**
 * Admin Service
 *
 * Plain function-based service for admin-only operations.
 * Handles analytics, user management, and organization insights.
 */

import { apiClient } from './apiClient';
import type { User, Category } from '../types';

export interface AnalyticsOverview {
  totalUsers: number;
  totalAssessments: number;
  averageScore: number;
  completionRate: number;
  assessmentsByCategory: { category: Category; count: number }[];
}

export interface UserAnalytics {
  id: string;
  name: string;
  email: string;
  assessmentCount: number;
  averageScore: number;
  lastAssessment: string | null;
}

/**
 * Get analytics overview for the organization (ADMIN only)
 */
export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  const response = await apiClient.get<AnalyticsOverview>('/admin/analytics/overview');
  return response;
};

/**
 * Get user analytics for the organization (ADMIN only)
 */
export const getUserAnalytics = async (): Promise<UserAnalytics[]> => {
  const response = await apiClient.get<{ users: UserAnalytics[] }>('/admin/analytics/users');
  return response.users;
};

/**
 * Get all users in the organization (ADMIN only)
 */
export const getOrganizationUsers = async (): Promise<User[]> => {
  const response = await apiClient.get<{ users: User[] }>('/admin/users');
  return response.users;
};
