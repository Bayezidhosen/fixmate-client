import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, setAuthToken } from '../lib/api.ts';
import { User } from '../types/index.ts';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  adminClaimRequired: boolean;
  refreshSession: () => Promise<void>;
  setAuthenticatedUser: (user: User | null, token?: string | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminClaimRequired, setAdminClaimRequired] = useState(false);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User | null; adminClaimRequired: boolean }>(
        '/api/auth/session'
      );
      setUser(data.user);
      setAdminClaimRequired(Boolean(data.adminClaimRequired));
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setAuthenticatedUser = useCallback((nextUser: User | null, token?: string | null) => {
    if (token !== undefined) {
      setAuthToken(token);
    }
    setUser(nextUser);
    if (nextUser?.role === 'admin') {
      setAdminClaimRequired(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        adminClaimRequired,
        refreshSession,
        setAuthenticatedUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
