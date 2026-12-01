import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Download, ReceiptText } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { apiFetch, downloadInvoicePdf } from '../lib/api.ts';
import { Payment } from '../types/index.ts';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';
import { Skeleton } from '../components/ui/skeleton.tsx';

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';

  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setError('Missing payment session identifier.');
      setLoading(false);
      return;
    }

    apiFetch<{ payment: Payment; verified: boolean }>(
      `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`
    )
      .then((res) => setPayment(res.payment))
      .catch((err) => setError(err.message || 'Could not verify payment.'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-lg shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
          <CardContent className="p-6 sm:p-8">
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                <Skeleton className="size-12 rounded-xl" />
                <Skeleton className="h-7 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : error || !payment ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10">
                  <AlertCircle className="size-7 text-destructive" aria-hidden="true" />
                </span>
                <h1 className="mt-5 font-display text-xl font-bold text-foreground">
                  Verification failed
                </h1>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>
                <Button className="mt-6" asChild>
                  <Link to="/dashboard/customer/bookings">Back to my bookings</Link>
                </Button>
              </div>
            ) : (
              <div>
                <span className="flex size-14 items-center justify-center rounded-2xl bg-success/10 text-success">
                  <CheckCircle2 className="size-7" aria-hidden="true" />
                </span>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                    Payment confirmed
                  </h1>
                  <Badge variant="success">Paid</Badge>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Your repair invoice has been verified and recorded.
                </p>

                <dl className="mt-6 divide-y rounded-xl border bg-card px-4 text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Service</dt>
                    <dd className="text-right font-medium text-foreground">
                      {payment.serviceTitle}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Technician</dt>
                    <dd className="font-medium text-foreground">{payment.technicianName}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="font-mono text-xs text-foreground">{payment.transactionId}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Paid at</dt>
                    <dd className="tabular-nums text-foreground">
                      {format(new Date(payment.paidAt), 'MMM d, yyyy · h:mm a')}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="font-semibold text-foreground">Amount paid</dt>
                    <dd className="font-display text-lg font-extrabold tabular-nums text-success">
                      ${payment.amount.toFixed(2)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      downloadInvoicePdf(payment).catch(() =>
                        toast.error('Could not generate the invoice PDF.')
                      )
                    }
                  >
                    <Download aria-hidden="true" />
                    Download invoice PDF
                  </Button>
                  <Button className="flex-1" asChild>
                    <Link to="/dashboard/customer/payments">
                      <ReceiptText aria-hidden="true" />
                      Payment history
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
