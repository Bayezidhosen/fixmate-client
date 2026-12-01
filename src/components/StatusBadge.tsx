import {
  CheckCircle2,
  Clock,
  PlayCircle,
  Ban,
  XCircle,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import { ApprovalStatus, BookingStatus, PaymentStatus } from '../types/index.ts';

type StatusValue = BookingStatus | ApprovalStatus | PaymentStatus;

const CONFIG: Record<
  StatusValue,
  { label: string; textClass: string; Icon: typeof Clock }
> = {
  requested: {
    label: 'Requested',
    textClass: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  },
  accepted: {
    label: 'Accepted',
    textClass: 'text-blue-700 dark:text-blue-400',
    Icon: CheckCircle2,
  },
  'in-progress': {
    label: 'In Progress',
    textClass: 'text-blue-700 dark:text-blue-400',
    Icon: PlayCircle,
  },
  completed: {
    label: 'Completed',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    textClass: 'text-red-700 dark:text-red-400',
    Icon: XCircle,
  },
  cancelled: {
    label: 'Cancelled',
    textClass: 'text-slate-600 dark:text-slate-400',
    Icon: Ban,
  },
  pending: {
    label: 'Pending Review',
    textClass: 'text-amber-700 dark:text-amber-400',
    Icon: Clock,
  },
  approved: {
    label: 'Approved',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
  paid: {
    label: 'Paid',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: CreditCard,
  },
  unpaid: {
    label: 'Unpaid',
    textClass: 'text-amber-700 dark:text-amber-400',
    Icon: AlertCircle,
  },
};

export function StatusLabel({ status }: { status: StatusValue }) {
  const cfg = CONFIG[status] || CONFIG.requested;
  const Icon = cfg.Icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}
