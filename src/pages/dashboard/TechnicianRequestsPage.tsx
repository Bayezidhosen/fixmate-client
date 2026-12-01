import React, { useEffect, useState } from 'react';
import { Check, X, Play, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { BookingTimelineModal } from '../../components/BookingTimelineModal.tsx';
import { apiFetch } from '../../lib/api.ts';
import { Booking } from '../../types/index.ts';

export function TechnicianRequestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [timelineBooking, setTimelineBooking] = useState<Booking | null>(null);
  const [completeTarget, setCompleteTarget] = useState<Booking | null>(null);
  const [finalAmount, setFinalAmount] = useState('');
  const [completionNote, setCompletionNote] = useState('');

  useEffect(() => {
    apiFetch<{ bookings: Booking[] }>('/api/bookings/technician')
      .then((res) => setBookings(res.bookings))
      .catch((err) => toast.error(err.message || 'Failed to load repair requests.'))
      .finally(() => setLoading(false));
  }, []);

  const transitionStatus = async (
    bookingId: string,
    status: 'accepted' | 'rejected' | 'in-progress'
  ) => {
    setBusyId(bookingId);
    try {
      const res = await apiFetch<{ booking: Booking }>(
        `/api/bookings/${bookingId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === res.booking._id ? res.booking : b))
      );
      toast.success(`Booking marked as ${status}.`);
    } catch (err: any) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completeTarget) return;

    const amount = Number(finalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error('Final amount must be greater than zero.');
      return;
    }

    setBusyId(completeTarget._id);
    try {
      const res = await apiFetch<{ booking: Booking }>(
        `/api/bookings/${completeTarget._id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: 'completed',
            finalAmount: amount,
            note: completionNote.trim() || undefined,
          }),
        }
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === res.booking._id ? res.booking : b))
      );
      toast.success('Repair marked completed! Customer can now pay online.');
      setCompleteTarget(null);
      setFinalAmount('');
      setCompletionNote('');
    } catch (err: any) {
      toast.error(err.message || 'Could not complete booking.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      title="Manage Repair Requests"
      breadcrumb="Dashboard / Technician / Requests"
    >
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-32 bg-white dark:bg-slate-900 rounded-xl" />
          <div className="h-32 bg-white dark:bg-slate-900 rounded-xl" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-sm text-slate-600 dark:text-slate-400">
          No customer repair requests assigned to you yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{b.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Preferred: {b.preferredDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>Customer: {b.customerName}</span>
                  </div>
                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                    {b.serviceTitle}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Phone: {b.customerPhone} · Address: {b.address}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 pt-1">
                    {b.problemDescription}
                  </p>
                </div>

                <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                  <StatusLabel status={b.status} />
                  <StatusLabel status={b.paymentStatus} />
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Base: ${b.basePrice.toFixed(2)}
                    {b.finalAmount !== null && ` · Final: $${b.finalAmount.toFixed(2)}`}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setTimelineBooking(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Timeline
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {b.status === 'requested' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === b._id}
                        onClick={() => transitionStatus(b._id, 'accepted')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept Request
                      </button>
                      <button
                        type="button"
                        disabled={busyId === b._id}
                        onClick={() => transitionStatus(b._id, 'rejected')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-medium"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </>
                  )}

                  {b.status === 'accepted' && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => transitionStatus(b._id, 'in-progress')}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Work
                    </button>
                  )}

                  {b.status === 'in-progress' && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => {
                        setCompleteTarget(b);
                        setFinalAmount(String(b.basePrice));
                        setCompletionNote('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BookingTimelineModal
        booking={timelineBooking}
        onClose={() => setTimelineBooking(null)}
      />

      {/* Complete Repair Modal requiring finalAmount > 0 */}
      {completeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Complete Repair Job
              </h2>
              <button
                type="button"
                onClick={() => setCompleteTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Enter the verified final amount for{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {completeTarget.serviceTitle}
              </span>
              . Base price: ${completeTarget.basePrice.toFixed(2)}.
            </p>
            <form onSubmit={handleCompleteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Final Amount (USD) *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Work Summary Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={completionNote}
                  onChange={(e) => setCompletionNote(e.target.value)}
                  placeholder="Replaced faulty part and verified diagnostics..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCompleteTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === completeTarget._id}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
                >
                  {busyId === completeTarget._id ? 'Completing...' : 'Confirm Completion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
