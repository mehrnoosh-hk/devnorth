/**
 * RegisterForm Component
 *
 * User registration form for creating new accounts.
 * Uses React Router for navigation after successful registration.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const RegisterForm: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!email.trim() || !password.trim()) {
      setError('Please fill in email and password');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      await register({
        email: email.trim(),
        password,
      });
      // Navigate to dashboard after successful registration
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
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
            <div className="w-10 h-10 bg-brand-turquoise text-brand-black rounded-md flex items-center justify-center shadow shadow-brand-turquoise/50">
              <UserPlus size={20} strokeWidth={3} />
            </div>
            <div>
              <h2 className="font-bold text-white tracking-tight text-xl">Create Account</h2>
              <p className="text-brand-forest text-sm">Sign up to get started</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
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
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-turquoise focus:ring-2 focus:ring-brand-turquoise/20 transition-all"
                placeholder="you@example.com"
                disabled={isLoading}
                required
              />
            </div>
          </div>

          {/* Password Fields */}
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
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-turquoise focus:ring-2 focus:ring-brand-turquoise/20 transition-all"
                placeholder="Min. 8 characters"
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-forest"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-brand-forest/30 rounded-lg text-white placeholder-brand-forest/50 focus:outline-none focus:border-brand-turquoise focus:ring-2 focus:ring-brand-turquoise/20 transition-all"
                placeholder="Re-enter password"
                disabled={isLoading}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-brand-turquoise hover:bg-brand-turquoise/90 text-brand-black font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-turquoise/20"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>

          {/* Switch to Login */}
          <div className="text-center pt-2">
            <p className="text-brand-forest text-sm">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-brand-turquoise hover:text-brand-turquoise/80 font-semibold transition-colors"
              >
                Sign In
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
