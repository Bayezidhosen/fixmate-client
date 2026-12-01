import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar, getDashboardPath } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { User } from '../types/index.ts';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../components/ui/form.tsx';
import { Input } from '../components/ui/input.tsx';
import { Separator } from '../components/ui/separator.tsx';

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type SignInValues = z.infer<typeof signInSchema>;

const adminSchema = z.object({
  name: z.string().trim().min(2, 'Admin name is required.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type AdminValues = z.infer<typeof adminSchema>;

const TRUST_POINTS = [
  'Admin-approved service listings only',
  'Payment unlocked after job completion',
  'Timestamped status timeline on every booking',
];

export function SignInPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthenticatedUser, adminClaimRequired } = useAuth();

  const [submitting, setSubmitting] = useState(false);

  // First-run Admin Setup state (only visible when no admin exists and env vars are unset)
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [claimingAdmin, setClaimingAdmin] = useState(false);

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: 'onBlur',
    defaultValues: { email: '', password: '' },
  });

  const adminForm = useForm<AdminValues>({
    resolver: zodResolver(adminSchema),
    mode: 'onBlur',
    defaultValues: { name: 'Platform Admin', email: '', password: '' },
  });

  const redirectAfterAuth = (user: User) => {
    const redirect = searchParams.get('redirect');
    if (redirect && redirect.startsWith('/')) {
      navigate(redirect, { replace: true });
    } else {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: values.email.trim(), password: values.password }),
      });
      setAuthenticatedUser(res.user, res.token);
      toast.success(`Signed in as ${res.user.name}`);
      redirectAfterAuth(res.user);
    } catch (err: any) {
      toast.error(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  });

  const handleAdminBootstrap = adminForm.handleSubmit(async (values) => {
    setClaimingAdmin(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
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
  });

  const fillDemo = (demoEmail: string) => {
    form.reset({ email: demoEmail, password: 'FixMate2026!' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="grid w-full max-w-5xl items-stretch gap-8 lg:grid-cols-2 lg:gap-0">
          {/* Brand panel */}
          <div className="relative hidden overflow-hidden rounded-2xl bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
            />
            <div className="relative">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15">
                  <Wrench className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-xl font-extrabold tracking-tight">FixMate</span>
              </Link>

              <h2 className="mt-12 text-balance font-display text-3xl font-extrabold leading-tight">
                One account for every repair you manage.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
                Customers track jobs and pay after completion. Technicians run their catalog and
                requests. Admins keep the whole marketplace verified.
              </p>
            </div>

            <ul className="relative mt-10 space-y-3">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span className="text-primary-foreground/90">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Form panel */}
          <div className="w-full">
            <Card className="border-border shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
              <CardContent className="p-6 sm:p-8">
                <Badge variant="info" className="mb-4">
                  <Wrench aria-hidden="true" />
                  FixMate account access
                </Badge>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Welcome back
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Sign in to your bookings, service catalog, or admin console.
                </p>

                <Form {...form}>
                  <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email address</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail
                                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <Input
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                className="pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock
                                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <Input
                                type="password"
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                      {submitting ? 'Signing in…' : 'Sign in'}
                      {!submitting && <ArrowRight aria-hidden="true" />}
                    </Button>
                  </form>
                </Form>

                {/* Seeded preview quick-fill */}
                <div className="mt-6 border-t pt-5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Quick-fill seeded preview accounts:
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillDemo('alex.rivera@fixmate.io')}
                    >
                      Demo Customer
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillDemo('maya.chen@fixmate.io')}
                    >
                      Demo Technician
                    </Button>
                  </div>
                </div>

                <Separator className="my-5" />

                <p className="text-center text-sm text-muted-foreground">
                  New to FixMate?{' '}
                  <Link
                    to="/sign-up"
                    className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    Create an account
                  </Link>
                </p>
              </CardContent>
            </Card>

            {/* One-Time Admin Setup Panel */}
            {adminClaimRequired && (
              <Card className="mt-4">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Shield className="size-4 text-primary" aria-hidden="true" />
                      <span className="font-display text-sm font-semibold text-foreground">
                        First-run admin setup
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAdminSetup((v) => !v)}
                    >
                      {showAdminSetup ? 'Hide' : 'Claim admin'}
                    </Button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    No administrator is configured yet. Set the initial admin email and password
                    once, or configure ADMIN_EMAIL and ADMIN_PASSWORD in server secrets.
                  </p>

                  {showAdminSetup && (
                    <Form {...adminForm}>
                      <form onSubmit={handleAdminBootstrap} className="mt-4 space-y-3 border-t pt-4">
                        <FormField
                          control={adminForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Admin name</FormLabel>
                              <FormControl>
                                <Input placeholder="Platform Admin" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={adminForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Admin email</FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="admin@yourdomain.com"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={adminForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Password</FormLabel>
                              <FormControl>
                                <Input
                                  type="password"
                                  placeholder="Password (6+ chars, upper & lower)"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          variant="secondary"
                          className="w-full"
                          disabled={claimingAdmin}
                        >
                          <ShieldCheck aria-hidden="true" />
                          {claimingAdmin ? 'Initializing…' : 'Initialize admin account'}
                        </Button>
                      </form>
                    </Form>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
