/**
 * AuthContext
 *
 * Provides authentication state and methods throughout the application.
 * Uses React Context API with hooks for modern state management.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '../services/apiClient';
import { STORAGE_KEYS, CUSTOM_EVENTS } from '../constants/storage';
import type { User, AuthResponse, LoginCredentials, RegisterData } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Initialize auth state from localStorage and verify with backend
   */
  useEffect(() => {
    let isMounted = true; // Fix race condition - prevent state updates if unmounted

    const initAuth = async () => {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const userJson = localStorage.getItem(STORAGE_KEYS.USER);

      if (!token || !userJson) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const storedUser = JSON.parse(userJson);
        if (isMounted) setUser(storedUser);

        // Verify token with backend
        const response = await apiClient.get<{ user: User }>('/auth/me');
        if (isMounted) {
          setUser(response.user);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
        }
      } catch (error) {
        // Token invalid or expired
        if (isMounted) clearAuth();
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initAuth();

    // Listen for logout events from apiClient (e.g., 401 errors)
    const handleLogout = () => {
      if (isMounted) {
        setUser(null);
        clearAuth();
      }
    };

    window.addEventListener(CUSTOM_EVENTS.AUTH_LOGOUT, handleLogout);
    return () => {
      isMounted = false; // Cleanup flag
      window.removeEventListener(CUSTOM_EVENTS.AUTH_LOGOUT, handleLogout);
    };
  }, []);

  /**
   * Login user
   */
  const login = async (credentials: LoginCredentials): Promise<void> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    setUser(response.user);
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
  };

  /**
   * Register new user
   */
  const register = async (data: RegisterData): Promise<void> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    setUser(response.user);
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
  };

  /**
   * Logout user
   */
  const logout = async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setUser(null);
      clearAuth();
    }
  };

  /**
   * Refresh user data from backend
   */
  const refreshUser = async (): Promise<void> => {
    const response = await apiClient.get<{ user: User }>('/auth/me');
    setUser(response.user);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
  };

  /**
   * Clear auth data
   */
  const clearAuth = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to access auth context
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
