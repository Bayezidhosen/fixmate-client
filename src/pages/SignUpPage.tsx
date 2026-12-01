import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Check, ShieldCheck, UserRound, Wrench, Wrench as WrenchIcon, X } from 'lucide-react';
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
import { cn } from '@/lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signUpSchema = z.object({
  role: z.enum(['customer', 'technician']),
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .regex(EMAIL_RE, 'Enter a valid email address.'),
  phone: z.string().trim(),
  area: z.string().trim(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .regex(/[A-Z]/, 'Add at least one uppercase letter.')
    .regex(/[a-z]/, 'Add at least one lowercase letter.'),
});

type SignUpValues = z.infer<typeof signUpSchema>;

const BENEFITS = [
  'Transparent base pricing before you book',
  'Live status timeline on every repair job',
  'Pay securely only after completion',
];

export function SignUpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuthenticatedUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: 'onBlur',
    defaultValues: {
      role: 'customer',
      name: '',
      email: '',
      phone: '',
      area: '',
      password: '',
    },
  });

  const role = form.watch('role');
  const password = form.watch('password');

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = form.handleSubmit(
    async (values) => {
      setSubmitting(true);
      try {
        const res = await apiFetch<{ user: User; token: string }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
            role: values.role,
            phone: values.phone.trim(),
            area: values.area.trim(),
          }),
        });
        setAuthenticatedUser(res.user, res.token);
        toast.success(`Welcome to FixMate, ${res.user.name}!`);

        const redirect = searchParams.get('redirect');
        if (redirect && redirect.startsWith('/')) {
          navigate(redirect, { replace: true });
        } else {
          navigate(getDashboardPath(res.user.role), { replace: true });
        }
      } catch (err: any) {
        toast.error(err.message || 'Registration failed.');
      } finally {
        setSubmitting(false);
      }
    },
    () => {
      toast.error('Please satisfy all password requirements.');
    }
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="grid w-full max-w-5xl items-stretch gap-8 lg:grid-cols-2 lg:gap-0">
          {/* Brand panel */}
          <div className="relative hidden overflow-hidden rounded-2xl bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
            />
            <div className="relative">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15">
                  <Wrench className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-xl font-extrabold tracking-tight">FixMate</span>
              </Link>

              <h2 className="mt-12 text-balance font-display text-3xl font-extrabold leading-tight">
                Join the marketplace built on verified repairs.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
                Book repairs as a customer, or list your services and grow your client base as a
                technician.
              </p>
            </div>

            <ul className="relative mt-10 space-y-3">
              {BENEFITS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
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
                  <WrenchIcon aria-hidden="true" />
                  Create FixMate account
                </Badge>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Create your account
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Choose whether you are booking repairs or offering technical services.
                </p>

                <Form {...form}>
                  <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Account type</FormLabel>
                          <FormControl>
                            <div
                              role="radiogroup"
                              aria-label="Account type"
                              className="grid grid-cols-2 gap-1 rounded-lg border bg-muted p-1"
                            >
                              {(
                                [
                                  { value: 'customer', label: 'Customer', icon: UserRound },
                                  {
                                    value: 'technician',
                                    label: 'Technician',
                                    icon: WrenchIcon,
                                  },
                                ] as const
                              ).map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  role="radio"
                                  aria-checked={field.value === option.value}
                                  onClick={() => field.onChange(option.value)}
                                  className={cn(
                                    'flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-all',
                                    field.value === option.value
                                      ? 'bg-card text-foreground shadow-sm'
                                      : 'text-muted-foreground hover:text-foreground'
                                  )}
                                >
                                  <option.icon className="size-4" aria-hidden="true" />
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Jordan Taylor" autoComplete="name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email address *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@example.com"
                              autoComplete="email"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="+1 555-0140"
                                autoComplete="tel"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="area"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Service area / city</FormLabel>
                            <FormControl>
                              <Input placeholder="Downtown" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password *</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Create a secure password"
                              autoComplete="new-password"
                              {...field}
                            />
                          </FormControl>
                          <ul className="space-y-1 pt-0.5 text-xs">
                            {[
                              { ok: hasMinLen, text: 'At least 6 characters' },
                              { ok: hasUpper, text: 'At least one uppercase letter' },
                              { ok: hasLower, text: 'At least one lowercase letter' },
                            ].map((rule) => (
                              <li
                                key={rule.text}
                                className={cn(
                                  'flex items-center gap-1.5 transition-colors',
                                  rule.ok ? 'text-success' : 'text-muted-foreground'
                                )}
                              >
                                {rule.ok ? (
                                  <Check className="size-3.5" aria-hidden="true" />
                                ) : (
                                  <X className="size-3.5" aria-hidden="true" />
                                )}
                                <span>{rule.text}</span>
                              </li>
                            ))}
                          </ul>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                      {submitting ? 'Creating account…' : 'Create account'}
                      {!submitting && <ArrowRight aria-hidden="true" />}
                    </Button>

                    {/* Continue with Google */}
                    <Button
                      type="button"
                      size="lg"
                      className="w-full mt-3"
                      disabled={submitting}
                      onClick={() => { window.location.href = '/api/auth/signin/google'; }}
                    >
                      Continue with Google
                    </Button>

                    <Separator className="my-5" />

                    <p className="text-center text-sm text-muted-foreground">
                      Already have an account?{' '}
                      <Link
                        to="/sign-in"
                        className="font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        Sign in
                      </Link>
                    </p>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}