import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ban, ClipboardList, Clock, CreditCard, Star } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { BookingTimelineModal } from '../../components/BookingTimelineModal.tsx';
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
import { Label } from '../../components/ui/label.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { Textarea } from '../../components/ui/textarea.tsx';
import { apiFetch } from '../../lib/api.ts';
import { cn } from '../../lib/utils.ts';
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
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <Skeleton className="h-20 w-full shrink-0 rounded-lg sm:w-24" />
                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-3 w-44" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3 w-full max-w-md" />
                  <Skeleton className="h-5 w-32" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <ClipboardList className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-lg font-semibold text-foreground">
            No Repair Bookings Yet
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Browse verified services and submit your first repair request.
          </p>
          <Button asChild className="mt-5">
            <Link to="/services">Find a Service</Link>
          </Button>
        </Card>
      ) : (
        <Reveal>
          <div className="space-y-4">
            {bookings.map((b) => (
              <Card key={b._id} className="p-5">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <SafeImage
                        src={b.serviceImage}
                        alt={b.serviceTitle}
                        className="h-full w-full object-cover"
                        fallbackLabel={b.serviceTitle}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{b.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Date: {b.preferredDate}</span>
                        <span aria-hidden="true">·</span>
                        <span>Tech: {b.technicianName}</span>
                      </div>
                      <h3 className="mt-1 truncate font-display text-base font-bold text-foreground">
                        {b.serviceTitle}
                      </h3>
                      <p className="mt-1 line-clamp-2 max-w-xl text-xs text-muted-foreground">
                        {b.problemDescription}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <StatusLabel status={b.status} />
                        <StatusLabel status={b.paymentStatus} />
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-xs text-muted-foreground">
                        Base:{' '}
                        <span className="tabular-nums">${b.basePrice.toFixed(2)}</span>
                        {b.finalAmount !== null && (
                          <>
                            {' · '}Final:{' '}
                            <span className="font-semibold tabular-nums text-foreground">
                              ${b.finalAmount.toFixed(2)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setTimelineBooking(b)}
                      >
                        <Clock aria-hidden="true" />
                        Timeline
                      </Button>

                      {b.status === 'requested' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId === b._id}
                          onClick={() => setConfirmCancel(b)}
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Ban aria-hidden="true" />
                          Cancel
                        </Button>
                      )}

                      {b.status === 'completed' && b.paymentStatus === 'unpaid' && (
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          disabled={busyId === b._id}
                          onClick={() => handlePayNow(b)}
                        >
                          <CreditCard aria-hidden="true" />
                          {busyId === b._id ? 'Starting Checkout...' : 'Pay Now'}
                        </Button>
                      )}

                      {b.status === 'completed' && b.paymentStatus === 'paid' && !b.rating && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReviewTarget(b);
                            setRating(5);
                            setReviewComment('');
                          }}
                          className="border-warning/50 text-warning hover:bg-warning/10 hover:text-warning"
                        >
                          <Star aria-hidden="true" />
                          Leave Review
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Reveal>
      )}

      {/* Timeline Modal */}
      <BookingTimelineModal
        booking={timelineBooking}
        onClose={() => setTimelineBooking(null)}
      />

      {/* Cancel Confirmation Modal */}
      {confirmCancel && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setConfirmCancel(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Cancel Repair Request?</DialogTitle>
              <DialogDescription>
                Are you sure you want to cancel your booking for{' '}
                <span className="font-medium text-foreground">
                  {confirmCancel.serviceTitle}
                </span>
                ?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmCancel(null)}
              >
                Keep Booking
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={busyId === confirmCancel._id}
                onClick={handleCancel}
              >
                {busyId === confirmCancel._id ? 'Cancelling...' : 'Confirm Cancel'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setReviewTarget(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Rate Your Repair</DialogTitle>
              <DialogDescription>
                Share how the repair went to help other customers.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-2">
                <span
                  id="review-rating-label"
                  className="text-sm font-medium text-foreground"
                >
                  Rating (1 to 5)
                </span>
                <div
                  role="group"
                  aria-labelledby="review-rating-label"
                  className="flex gap-2"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      aria-label={`Rate ${num} out of 5`}
                      aria-pressed={rating >= num}
                      className={cn(
                        'flex size-10 items-center justify-center rounded-md border transition-colors',
                        rating >= num
                          ? 'border-warning bg-warning/10 text-warning'
                          : 'border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <Star
                        aria-hidden="true"
                        className={rating >= num ? 'fill-current' : undefined}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="review-comment">Review Comment *</Label>
                <Textarea
                  id="review-comment"
                  rows={3}
                  required
                  minLength={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the repair went..."
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={busyId === reviewTarget._id}
              >
                {busyId === reviewTarget._id ? 'Saving...' : 'Submit Review'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
