import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { apiFetch } from '../lib/api.ts';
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
import { Skeleton } from '../components/ui/skeleton.tsx';

interface PreviewSessionInfo {
  id: string;
  bookingId: string;
  amount: number;
  serviceTitle: string;
  technicianName: string;
  paid: boolean;
}

const CARD_RE = /^\d{16}$/;

const checkoutSchema = z.object({
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s+/g, ''))
    .refine(
      (v) => CARD_RE.test(v),
      'Enter the 16-digit Stripe test card (4242 4242 4242 4242).'
    ),
  expiry: z.string().trim().min(1, 'Expiry is required.'),
  cvc: z.string().trim().min(3, 'CVC is required.'),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function PaymentCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id') || '';

  const [session, setSession] = useState<PreviewSessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onBlur',
    defaultValues: { cardNumber: '4242 4242 4242 4242', expiry: '12/28', cvc: '424' },
  });

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    apiFetch<{ session: PreviewSessionInfo }>(
      `/api/payments/preview-session/${encodeURIComponent(sessionId)}`
    )
      .then((res) => setSession(res.session))
      .catch((err) => toast.error(err.message || 'Checkout session expired.'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const handlePay = form.handleSubmit(
    async (values) => {
      if (!session) return;

      const digits = values.cardNumber;
      setSubmitting(true);
      try {
        const res = await apiFetch<{ redirectUrl: string }>(
          '/api/payments/confirm-preview-checkout',
          {
            method: 'POST',
            body: JSON.stringify({
              sessionId: session.id,
              cardLast4: digits.slice(-4),
            }),
          }
        );
        navigate(res.redirectUrl, { replace: true });
      } catch (err: any) {
        toast.error(err.message || 'Payment failed.');
        setSubmitting(false);
      }
    },
    () => {
      toast.error('Enter the 16-digit Stripe test card (4242 4242 4242 4242).');
    }
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
          <CardContent className="p-6 sm:p-8">
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : !session ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10">
                  <CreditCard className="size-6 text-destructive" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-medium text-destructive">
                  Checkout session not found or expired.
                </p>
                <Button className="mt-5" onClick={() => navigate('/dashboard/customer/bookings')}>
                  Return to bookings
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 border-b pb-4">
                  <div className="min-w-0">
                    <Badge variant="info">Stripe test mode checkout</Badge>
                    <h1 className="mt-2 truncate font-display text-lg font-bold text-foreground">
                      {session.serviceTitle}
                    </h1>
                  </div>
                  <p className="shrink-0 font-display text-xl font-extrabold tabular-nums text-foreground">
                    ${session.amount.toFixed(2)}
                  </p>
                </div>

                <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                  <span>
                    Technician: {session.technicianName} · Card details are never stored.
                  </span>
                </p>

                <Form {...form}>
                  <form onSubmit={handlePay} className="mt-5 space-y-4">
                    <FormField
                      control={form.control}
                      name="cardNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Test card number</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <CreditCard
                                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <Input
                                inputMode="numeric"
                                autoComplete="cc-number"
                                className="pl-9 font-mono tracking-wider"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="expiry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="MM/YY"
                                autoComplete="cc-exp"
                                className="font-mono"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="cvc"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>CVC</FormLabel>
                            <FormControl>
                              <Input
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                className="font-mono"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                      <Lock aria-hidden="true" />
                      {submitting
                        ? 'Processing test payment…'
                        : `Pay $${session.amount.toFixed(2)} now`}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-muted-foreground"
                      onClick={() => navigate(`/payment/cancel?booking_id=${session.bookingId}`)}
                    >
                      <ArrowLeft aria-hidden="true" />
                      Cancel payment
                    </Button>
                  </form>
                </Form>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
