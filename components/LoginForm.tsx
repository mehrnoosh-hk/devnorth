/**
 * LoginForm Component
 *
 * User login form with email/password authentication.
 * Uses React Router for navigation after successful login.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, type LoginCredentials } from '../types';

export const LoginForm: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === UserRole.ADMIN) {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }  
    }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!credentials.email.trim() || !credentials.password.trim()) {
      setError('Please enter both email and password');
      return;
    }

    setIsLoading(true);

    try {
      await login(credentials);
      // Navigate to dashboard after successful login
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-brand-black">
      <div className="bg-brand-black rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] w-full max-w-md border border-brand-forest/30">
        {/* Header */}
        <div className="px-6 py-5 border-b border-brand-forest/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-aqua text-brand-black rounded-md flex items-center justify-center shadow shadow-brand-aqua/50">
              <LogIn size={20} strokeWidth={3} />
            </div>
            <div>
              <h2 className="font-bold text-white tracking-tight text-xl">Welcome Back</h2>
              <p className="text-brand-forest text-sm">Sign in to your account</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-forest"
              />
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => {
                  setCredentials({ ...credentials, email: e.target.value });
                  if (error) setError(null);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-aqua focus:ring-2 focus:ring-brand-aqua/20 transition-all"
                placeholder="you@example.com"
                disabled={isLoading}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-forest"
              />
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => {
                  setCredentials({ ...credentials, password: e.target.value });
                  if (error) setError(null);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-aqua focus:ring-2 focus:ring-brand-aqua/20 transition-all"
                placeholder="Enter your password"
                disabled={isLoading}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand-aqua hover:bg-brand-aqua/90 text-brand-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-aqua/20"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

          {/* Switch to Register */}
          <div className="text-center pt-2">
            <p className="text-brand-forest text-sm">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="text-brand-aqua hover:text-brand-aqua/80 font-semibold transition-colors"
              >
                Sign Up
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
