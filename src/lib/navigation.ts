import type { UserRole } from '../types/index.ts';

/** Maps an authenticated user's role to its dashboard landing route. */
export function getDashboardPath(role?: UserRole | string) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'technician') return '/dashboard/technician';
  return '/dashboard/customer';
}
