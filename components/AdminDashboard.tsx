/**
 * AdminDashboard Component
 *
 * Main dashboard for admins to manage competencies, view analytics, and monitor users.
 * TODO: Implement full admin dashboard with analytics and competency management
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-black p-4">
      <div className="bg-brand-black rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] w-full max-w-2xl border border-brand-forest/30 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-brand-turquoise/20 text-brand-turquoise rounded-md flex items-center justify-center">
            <Shield size={24} />
          </div>
          <div>
            <h2 className="font-bold text-white text-2xl">Admin Dashboard</h2>
            <p className="text-brand-forest">
              Welcome, {user?.firstName && user?.lastName
                ? `${user.firstName} ${user.lastName}`
                : user?.email}
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <p className="text-brand-forest">
            This admin dashboard is under construction. It will include:
          </p>
          <ul className="list-disc list-inside text-brand-forest space-y-2 ml-4">
            <li>Organization analytics and insights</li>
            <li>Competency management (create, edit, delete)</li>
            <li>User management and monitoring</li>
            <li>Assessment history for all users</li>
          </ul>
        </div>

        <button
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className="w-full py-3 bg-brand-forest/20 hover:bg-brand-forest/30 text-brand-turquoise font-bold rounded-lg transition-all border border-brand-forest/30"
        >
          Logout
        </button>
      </div>
    </div>
  );
};
