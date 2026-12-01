import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, ShieldCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../components/ui/alert-dialog.tsx';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader } from '../../components/ui/card.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { apiFetch } from '../../lib/api.ts';
import { User, UserRole } from '../../types/index.ts';
import { cn } from '@/lib/utils';

const ROLE_OPTIONS: UserRole[] = ['customer', 'technician', 'admin'];

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ users: User[] }>('/api/admin/users')
      .then((res) => setUsers(res.users))
      .catch((err) => toast.error(err.message || 'Failed to load users.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      const res = await apiFetch<{ user: User }>(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setUsers((prev) => prev.map((u) => (u._id === res.user._id ? res.user : u)));
      toast.success(`Role updated to ${role}.`);
    } catch (err: any) {
      toast.error(err.message || 'Could not update role.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      title="Manage Users"
      breadcrumb="Dashboard / Admin / Users"
    >
      <Reveal delay={0.05}>
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-foreground">
                Registered Accounts ({users.length})
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Self-role modification is locked for safety.
              </p>
            </div>
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
              aria-hidden="true"
            >
              <ShieldCheck className="size-5" />
            </span>
          </CardHeader>

          <CardContent className="pt-0">
            {loading ? (
              <div className="space-y-3" aria-busy="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-accent">
                  <Users className="size-6 text-accent-foreground" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-foreground">
                    No users found
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Registered accounts will appear here as soon as they sign up.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?._id;
                    const joinedAt = new Date(u.createdAt);
                    const joinedLabel = Number.isNaN(joinedAt.getTime())
                      ? '—'
                      : format(joinedAt, 'MMM d, yyyy');
                    return (
                      <TableRow key={u._id}>
                        <TableCell className="py-3 font-medium text-foreground">
                          {u.name}
                          {isSelf && (
                            <span className="ml-1.5 text-xs font-medium text-primary">
                              (You)
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-muted-foreground">
                          {u.email}
                        </TableCell>
                        <TableCell className="py-3 text-muted-foreground">
                          {u.area || '—'}
                        </TableCell>
                        <TableCell className="py-3 tabular-nums text-muted-foreground">
                          {joinedLabel}
                        </TableCell>
                        <TableCell className="py-3 text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSelf || busyId === u._id}
                                aria-label={`Role for ${u.name}`}
                                className="ml-auto capitalize"
                              >
                                {u.role}
                                <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Change role for {u.name}?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Pick the new platform role for {u.email}. This takes
                                  effect immediately.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="grid gap-2">
                                {ROLE_OPTIONS.map((role) => (
                                  <AlertDialogAction
                                    key={role}
                                    disabled={busyId === u._id || role === u.role}
                                    className={cn(
                                      role === u.role
                                        ? buttonVariants({ variant: 'outline' })
                                        : buttonVariants({ variant: 'destructive' }),
                                      'justify-start capitalize'
                                    )}
                                    onClick={() => handleRoleChange(u._id, role)}
                                  >
                                    {role === u.role ? `${role} (current)` : `Set as ${role}`}
                                  </AlertDialogAction>
                                ))}
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </Reveal>
    </DashboardLayout>
  );
}
