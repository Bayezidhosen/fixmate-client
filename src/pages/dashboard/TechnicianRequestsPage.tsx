import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Inbox, Play, X } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { BookingTimelineModal } from '../../components/BookingTimelineModal.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog.tsx';
import { Input } from '../../components/ui/input.tsx';
import { Label } from '../../components/ui/label.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { Textarea } from '../../components/ui/textarea.tsx';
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
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent">
            <Inbox className="size-6 text-accent-foreground" aria-hidden="true" />
          </span>
          <p className="font-display text-lg font-semibold text-foreground">
            No repair requests yet
          </p>
          <p className="text-sm text-muted-foreground">
            No customer repair requests assigned to you yet.
          </p>
        </div>
      ) : (
        <Reveal>
          <div className="space-y-4">
            {bookings.map((b) => (
              <Card key={b._id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{b.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Preferred: {b.preferredDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>Customer: {b.customerName}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {b.serviceTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Phone: {b.customerPhone} · Address: {b.address}
                    </p>
                    <p className="pt-1 text-sm text-foreground">{b.problemDescription}</p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <StatusLabel status={b.status} />
                      <StatusLabel status={b.paymentStatus} />
                    </div>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      Base: ${b.basePrice.toFixed(2)}
                      {b.finalAmount !== null && ` · Final: $${b.finalAmount.toFixed(2)}`}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTimelineBooking(b)}
                  >
                    <Clock aria-hidden="true" />
                    Timeline
                  </Button>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === 'requested' && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          disabled={busyId === b._id}
                          onClick={() => transitionStatus(b._id, 'accepted')}
                        >
                          <Check aria-hidden="true" />
                          Accept Request
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId === b._id}
                          onClick={() => transitionStatus(b._id, 'rejected')}
                          className="border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <X aria-hidden="true" />
                          Reject
                        </Button>
                      </>
                    )}

                    {b.status === 'accepted' && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId === b._id}
                        onClick={() => transitionStatus(b._id, 'in-progress')}
                      >
                        <Play aria-hidden="true" />
                        Start Work
                      </Button>
                    )}

                    {b.status === 'in-progress' && (
                      <Button
                        type="button"
                        variant="success"
                        size="sm"
                        disabled={busyId === b._id}
                        onClick={() => {
                          setCompleteTarget(b);
                          setFinalAmount(String(b.basePrice));
                          setCompletionNote('');
                        }}
                      >
                        <CheckCircle2 aria-hidden="true" />
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Reveal>
      )}

      <BookingTimelineModal
        booking={timelineBooking}
        onClose={() => setTimelineBooking(null)}
      />

      {/* Complete Repair Modal requiring finalAmount > 0 */}
      {completeTarget && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setCompleteTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Complete Repair Job</DialogTitle>
              <DialogDescription>
                Enter the verified final amount for{' '}
                <span className="font-semibold text-foreground">
                  {completeTarget.serviceTitle}
                </span>
                . Base price: ${completeTarget.basePrice.toFixed(2)}.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCompleteSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="final-amount">
                  Final Amount (USD){' '}
                  <span aria-hidden="true" className="text-destructive">
                    *
                  </span>
                </Label>
                <Input
                  id="final-amount"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="completion-note">Work Summary Note (Optional)</Label>
                <Textarea
                  id="completion-note"
                  rows={3}
                  value={completionNote}
                  onChange={(e) => setCompletionNote(e.target.value)}
                  placeholder="Replaced faulty part and verified diagnostics..."
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCompleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="success"
                  disabled={busyId === completeTarget._id}
                >
                  {busyId === completeTarget._id ? 'Completing...' : 'Confirm Completion'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
