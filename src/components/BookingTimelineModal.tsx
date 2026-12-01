import { format } from 'date-fns';
import { CheckCircle2, Clock } from 'lucide-react';
import { Booking } from '../types/index.ts';
import { StatusLabel } from './StatusBadge.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog.tsx';

export function BookingTimelineModal({
  booking,
  onClose,
}: {
  booking: Booking | null;
  onClose: () => void;
}) {
  if (!booking) return null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="border-b px-6 py-4 text-left">
          <DialogDescription className="font-mono text-xs text-muted-foreground">
            JOB #{booking._id.slice(-6).toUpperCase()}
          </DialogDescription>
          <DialogTitle className="truncate pr-8">{booking.serviceTitle}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex items-center justify-between gap-4 border-b pb-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Technician</p>
              <p className="truncate text-sm font-medium text-foreground">
                {booking.technicianName}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs text-muted-foreground">Current Status</p>
              <div className="mt-1">
                <StatusLabel status={booking.status} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Repair progress history
            </h3>
            <ol className="space-y-4">
              {booking.statusHistory.map((entry, idx) => {
                const isLast = idx === booking.statusHistory.length - 1;
                return (
                  <li key={`${entry.status}-${idx}`} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[7px] top-6 h-[calc(100%+0.5rem)] w-px bg-border"
                      />
                    )}
                    <span className="relative mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full bg-background">
                      {isLast ? (
                        <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                      ) : (
                        <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusLabel status={entry.status} />
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          {format(new Date(entry.timestamp), 'MMM d, yyyy · h:mm a')}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="mt-1.5 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
