import { format } from 'date-fns';
import { X, CheckCircle2, Clock } from 'lucide-react';
import { Booking } from '../types/index.ts';
import { StatusLabel } from './StatusBadge.tsx';

export function BookingTimelineModal({
  booking,
  onClose,
}: {
  booking: Booking | null;
  onClose: () => void;
}) {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              JOB #{booking._id.slice(-6).toUpperCase()}
            </p>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white truncate">
              {booking.serviceTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timeline"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <div className="flex items-center justify-between text-sm pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Technician</p>
              <p className="font-medium text-slate-900 dark:text-white">{booking.technicianName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Current Status</p>
              <div className="mt-0.5">
                <StatusLabel status={booking.status} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Repair Progress History
            </h3>
            <ol className="space-y-4">
              {booking.statusHistory.map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    {idx === booking.statusHistory.length - 1 ? (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <StatusLabel status={entry.status} />
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {format(new Date(entry.timestamp), 'MMM d, yyyy · h:mm a')}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
