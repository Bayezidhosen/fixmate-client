import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  PlayCircle,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from './ui/badge.tsx';
import { cn } from '@/lib/utils';
import type { ApprovalStatus, BookingStatus, PaymentStatus } from '../types/index.ts';

type StatusValue = BookingStatus | ApprovalStatus | PaymentStatus;

type Variant = 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive' | 'info';

const CONFIG: Record<StatusValue, { label: string; variant: Variant; Icon: LucideIcon }> = {
  requested: { label: 'Requested', variant: 'warning', Icon: Clock },
  accepted: { label: 'Accepted', variant: 'info', Icon: CheckCircle2 },
  'in-progress': { label: 'In Progress', variant: 'info', Icon: PlayCircle },
  completed: { label: 'Completed', variant: 'success', Icon: CheckCircle2 },
  rejected: { label: 'Rejected', variant: 'destructive', Icon: XCircle },
  cancelled: { label: 'Cancelled', variant: 'secondary', Icon: Ban },
  pending: { label: 'Pending Review', variant: 'warning', Icon: Clock },
  approved: { label: 'Approved', variant: 'success', Icon: CheckCircle2 },
  paid: { label: 'Paid', variant: 'success', Icon: CreditCard },
  unpaid: { label: 'Unpaid', variant: 'warning', Icon: AlertCircle },
};

export function StatusLabel({
  status,
  className,
}: {
  status: StatusValue;
  className?: string;
}) {
  const cfg = CONFIG[status] || CONFIG.requested;
  const Icon = cfg.Icon;

  return (
    <Badge variant={cfg.variant} className={cn('font-semibold', className)}>
      <Icon className="shrink-0" aria-hidden="true" />
      {cfg.label}
    </Badge>
  );
}
