import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, CreditCard, Star, Ban, X } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { BookingTimelineModal } from '../../components/BookingTimelineModal.tsx';
import { apiFetch } from '../../lib/api.ts';
import { Booking } from '../../types/index.ts';

export function CustomerBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [timelineBooking, setTimelineBooking] = useState<Booking | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadBookings = () => {
    setLoading(true);
    apiFetch<{ bookings: Booking[] }>('/api/bookings/my')
      .then((res) => setBookings(res.bookings))
      .catch((err) => toast.error(err.message || 'Failed to load bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async () => {
    if (!confirmCancel) return;
    setBusyId(confirmCancel._id);
    try {
      const res = await apiFetch<{ booking: Booking }>(
        `/api/bookings/${confirmCancel._id}/cancel`,
        { method: 'PATCH' }
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === res.booking._id ? res.booking : b))
      );
      toast.success('Repair booking cancelled.');
      setConfirmCancel(null);
    } catch (err: any) {
      toast.error(err.message || 'Could not cancel booking.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePayNow = async (booking: Booking) => {
    setBusyId(booking._id);
    try {
      const res = await apiFetch<{ mode: string; url: string }>(
        '/api/payments/create-checkout-session',
        {
          method: 'POST',
          body: JSON.stringify({ bookingId: booking._id }),
        }
      );
      if (res.mode === 'preview' && res.url) {
        const parsed = new URL(res.url);
        navigate(`${parsed.pathname}${parsed.search}`);
      } else if (res.url) {
        window.location.href = res.url;
      }
    } catch (err: any) {
      toast.error(err.message || 'Unable to start checkout.');
      setBusyId(null);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setBusyId(reviewTarget._id);
    try {
      const res = await apiFetch<{ booking: Booking }>(
        `/api/bookings/${reviewTarget._id}/review`,
        {
          method: 'POST',
          body: JSON.stringify({ rating, reviewComment }),
        }
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === res.booking._id ? res.booking : b))
      );
      toast.success('Thank you for your review!');
      setReviewTarget(null);
      setReviewComment('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save review.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      title="My Bookings"
      breadcrumb="Dashboard / Customer / Bookings"
    >
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white">
            No Repair Bookings Yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Browse verified services and submit your first repair request.
          </p>
          <Link
            to="/services"
            className="mt-5 inline-block px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium"
          >
            Find a Service
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <SafeImage
                    src={b.serviceImage}
                    alt={b.serviceTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{b.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Date: {b.preferredDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>Tech: {b.technicianName}</span>
                  </div>
                  <h3 className="mt-1 text-base font-display font-bold text-slate-900 dark:text-white truncate">
                    {b.serviceTitle}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 max-w-xl">
                    {b.problemDescription}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <StatusLabel status={b.status} />
                    <StatusLabel status={b.paymentStatus} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 dark:border-slate-800">
                <div className="lg:text-right">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Base: <span className="tabular-nums">${b.basePrice.toFixed(2)}</span>
                    {b.finalAmount !== null && (
                      <>
                        {' · '}Final:{' '}
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          ${b.finalAmount.toFixed(2)}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimelineBooking(b)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Timeline
                  </button>

                  {b.status === 'requested' && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => setConfirmCancel(b)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}

                  {b.status === 'completed' && b.paymentStatus === 'unpaid' && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => handlePayNow(b)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap disabled:opacity-60"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {busyId === b._id ? 'Starting Checkout...' : 'Pay Now'}
                    </button>
                  )}

                  {b.status === 'completed' && b.paymentStatus === 'paid' && !b.rating && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(b);
                        setRating(5);
                        setReviewComment('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 whitespace-nowrap"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Leave Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timeline Modal */}
      <BookingTimelineModal
        booking={timelineBooking}
        onClose={() => setTimelineBooking(null)}
      />

      {/* Cancel Confirmation Modal */}
      {confirmCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Cancel Repair Request?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to cancel your booking for{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {confirmCancel.serviceTitle}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCancel(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={busyId === confirmCancel._id}
                onClick={handleCancel}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
              >
                {busyId === confirmCancel._id ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Rate Your Repair
              </h2>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Rating (1 to 5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`p-2 rounded-lg border ${
                        rating >= num
                          ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the repair went..."
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={busyId === reviewTarget._id}
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                {busyId === reviewTarget._id ? 'Saving...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
