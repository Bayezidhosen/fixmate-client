import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { apiFetch, downloadInvoicePdf } from '../lib/api.ts';
import { Payment } from '../types/index.ts';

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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          {loading ? (
            <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
              Verifying payment with Stripe...
            </div>
          ) : error || !payment ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                Verification Failed
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
              <Link
                to="/dashboard/customer/bookings"
                className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium"
              >
                Back to My Bookings
              </Link>
            </div>
          ) : (
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                Payment Confirmed
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Your repair invoice has been verified and recorded.
              </p>

              <dl className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Service</dt>
                  <dd className="font-medium text-slate-900 dark:text-white text-right">
                    {payment.serviceTitle}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Technician</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">
                    {payment.technicianName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Transaction ID</dt>
                  <dd className="font-mono text-xs text-slate-900 dark:text-white">
                    {payment.transactionId}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Paid At</dt>
                  <dd className="tabular-nums text-slate-900 dark:text-white">
                    {format(new Date(payment.paidAt), 'MMM d, yyyy · h:mm a')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">Amount Paid</dt>
                  <dd className="text-lg font-display font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    ${payment.amount.toFixed(2)}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() =>
                    downloadInvoicePdf(payment).catch(() =>
                      toast.error('Could not generate the invoice PDF.')
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Download className="w-4 h-4" />
                  Download Invoice PDF
                </button>
                <Link
                  to="/dashboard/customer/payments"
                  className="flex-1 text-center px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                >
                  View Payment History
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
