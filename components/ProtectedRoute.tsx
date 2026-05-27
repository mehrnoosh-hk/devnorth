/**
 * ProtectedRoute Component
 *
 * Wrapper component for role-based access control.
 * Renders children only if user is authenticated and has required role.
 * Uses React Router's Navigate to redirect unauthenticated/unauthorized users.
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export const ProtectedRoute: React.FC<Props> = ({ children, requiredRole }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-black">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-brand-aqua/30 border-t-brand-aqua rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-brand-forest">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access - redirect to dashboard if unauthorized
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  // User is authenticated and has required role
  return <>{children}</>;
};
