/**
 * API Client Service
 *
 * Centralized HTTP client for backend communication with JWT authentication.
 * Handles token injection, error handling, and request/response interceptors.
 */

import { env } from "../config/env"

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { STORAGE_KEYS, CUSTOM_EVENTS } from '../constants/storage';

const API_BASE_URL = env.VITE_API_BASE_URL
const DEFAULT_TIMEOUT = 30000; // 30 seconds

export interface ApiError {
  message: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}

class ApiClient {
  private axiosInstance: AxiosInstance;

  constructor(baseUrl: string = API_BASE_URL, timeout: number = DEFAULT_TIMEOUT) {
    // Create axios instance with base configuration
    this.axiosInstance = axios.create({
      baseURL: baseUrl,
      timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Setup request interceptor to inject JWT token and userId
    this.axiosInstance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Inject userId from stored user data
        const userJson = localStorage.getItem(STORAGE_KEYS.USER);
        if (userJson && config.headers) {
          try {
            const user = JSON.parse(userJson);
            if (user.id) {
              config.headers['X-User-ID'] = user.id;
            }
          } catch (error) {
            // Silently fail if user data is invalid
          }
        }
        
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Setup response interceptor to handle errors
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const apiError: ApiError = {
          message: 'An unexpected error occurred',
          statusCode: error.response?.status,
        };

        if (error.response) {
          // Server responded with error status
          const errorData = error.response.data as any;
          apiError.message = errorData?.message || 'Request failed';
          apiError.errors = errorData?.errors;

          // Handle 401 Unauthorized - token expired or invalid
          if (error.response.status === 401) {
            localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
            localStorage.removeItem(STORAGE_KEYS.USER);
            window.dispatchEvent(new Event(CUSTOM_EVENTS.AUTH_LOGOUT));
          }
        } else if (error.code === 'ECONNABORTED') {
          // Timeout error
          apiError.message = `Request timeout after ${this.axiosInstance.defaults.timeout}ms`;
          apiError.statusCode = 408;
        } else if (error.request) {
          // Network error
          apiError.message = 'Network error - please check your connection';
        }

        return Promise.reject(apiError);
      }
    );
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, queryParams?: Record<string, string>): Promise<T> {
    const response = await this.axiosInstance.get<T>(endpoint, {
      params: queryParams,
    });
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.axiosInstance.post<T>(endpoint, data);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.axiosInstance.put<T>(endpoint, data);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.axiosInstance.delete<T>(endpoint);
    return response.data;
  }

  /**
   * PATCH request
   */
  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    const response = await this.axiosInstance.patch<T>(endpoint, data);
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
