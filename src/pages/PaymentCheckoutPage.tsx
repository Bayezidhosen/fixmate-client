import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCard, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { apiFetch } from '../lib/api.ts';

interface PreviewSessionInfo {
  id: string;
  bookingId: string;
  amount: number;
  serviceTitle: string;
  technicianName: string;
  paid: boolean;
}

export function PaymentCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id') || '';

  const [session, setSession] = useState<PreviewSessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('424');
  const [submitting, setSubmitting] = useState(false);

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

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    const digits = cardNumber.replace(/\s+/g, '');
    if (digits.length < 16 || !/^\d+$/.test(digits)) {
      toast.error('Enter the 16-digit Stripe test card (4242 4242 4242 4242).');
      return;
    }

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
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading checkout session...
            </div>
          ) : !session ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-red-600 dark:text-red-400">
                Checkout session not found or expired.
              </p>
              <button
                type="button"
                onClick={() => navigate('/dashboard/customer/bookings')}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
              >
                Return to Bookings
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Stripe Test Mode Checkout
                  </p>
                  <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
                    {session.serviceTitle}
                  </h1>
                </div>
                <p className="text-xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  ${session.amount.toFixed(2)}
                </p>
              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Technician: {session.technicianName} · Card details are never stored.
              </p>

              <form onSubmit={handlePay} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Test Card Number
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Expiry
                    </label>
                    <input
                      type="text"
                      required
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      CVC
                    </label>
                    <input
                      type="text"
                      required
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Processing Test Payment...'
                      : `Pay $${session.amount.toFixed(2)} Now`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/payment/cancel?booking_id=${session.bookingId}`)}
                  className="w-full py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Cancel Payment
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
