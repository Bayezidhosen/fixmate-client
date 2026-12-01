import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { UserRole } from '../types/index.ts';
import { getDashboardPath } from './Navbar.tsx';
import { Skeleton } from './ui/skeleton.tsx';
import { Button } from './ui/button.tsx';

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
      <div className="min-h-screen bg-background p-8" aria-busy="true">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-8 w-56" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-72 rounded-xl" />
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
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-xl border bg-card p-8 text-center shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-warning/10 text-warning">
            <ShieldAlert className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-lg font-bold text-foreground">
            Role access restricted
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            This workspace is reserved for{' '}
            <span className="font-semibold uppercase">{allowedRoles.join(' / ')}</span> accounts.
            Your current role is{' '}
            <span className="font-semibold capitalize text-foreground">{user.role}</span>.
          </p>
          <Button className="mt-6" asChild>
            <Link to={getDashboardPath(user.role)}>Go to your dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
