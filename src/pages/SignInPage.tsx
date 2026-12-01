import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Wrench, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar, getDashboardPath } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { User } from '../types/index.ts';

export function SignInPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthenticatedUser, adminClaimRequired } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // First-run Admin Setup state (only visible when no admin exists and env vars are unset)
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminName, setAdminName] = useState('Platform Admin');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [claimingAdmin, setClaimingAdmin] = useState(false);

  const redirectAfterAuth = (user: User) => {
    const redirect = searchParams.get('redirect');
    if (redirect && redirect.startsWith('/')) {
      navigate(redirect, { replace: true });
    } else {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setAuthenticatedUser(res.user, res.token);
      toast.success(`Signed in as ${res.user.name}`);
      redirectAfterAuth(res.user);
    } catch (err: any) {
      toast.error(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimingAdmin(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({
          name: adminName.trim(),
          email: adminEmail.trim(),
          password: adminPassword,
        }),
      });
      setAuthenticatedUser(res.user, res.token);
      toast.success('Administrator account initialized!');
      navigate('/dashboard/admin', { replace: true });
    } catch (err: any) {
      toast.error(err.message || 'Could not initialize admin account.');
    } finally {
      setClaimingAdmin(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('FixMate2026!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
              <Wrench className="w-4 h-4" />
              <span className="text-xs font-semibold">FixMate Account Access</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
              Sign In
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Access your bookings, technician services, or admin console.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            {/* Seeded Preview Quick-Fill */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                Quick-fill seeded preview accounts:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('alex.rivera@fixmate.io')}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Demo Customer
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('maya.chen@fixmate.io')}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Demo Technician
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              New to FixMate?{' '}
              <Link to="/sign-up" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          {/* One-Time Admin Setup Panel (Only active before an admin is configured/claimed) */}
          {adminClaimRequired && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                    First-Run Admin Setup
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAdminSetup((v) => !v)}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {showAdminSetup ? 'Hide' : 'Claim Admin'}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                No administrator is configured yet. Set the initial admin email and password once, or configure ADMIN_EMAIL and ADMIN_PASSWORD in server secrets.
              </p>

              {showAdminSetup && (
                <form onSubmit={handleAdminBootstrap} className="mt-4 space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Admin Name"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Password (6+ chars, upper & lower)"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={claimingAdmin}
                    className="w-full py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium"
                  >
                    {claimingAdmin ? 'Initializing...' : 'Initialize Admin Account'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
