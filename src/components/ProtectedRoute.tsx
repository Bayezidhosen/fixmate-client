import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { UserRole } from '../types/index.ts';
import { getDashboardPath } from './Navbar.tsx';

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] p-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-8 w-56 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/sign-in?redirect=${redirect}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white">
            Role Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This workspace is reserved for {allowedRoles.join(' / ')} accounts. Your current role is{' '}
            <span className="font-semibold text-slate-900 dark:text-white capitalize">
              {user.role}
            </span>
            .
          </p>
          <Link
            to={getDashboardPath(user.role)}
            className="mt-6 inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
          >
            Go to Your Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
