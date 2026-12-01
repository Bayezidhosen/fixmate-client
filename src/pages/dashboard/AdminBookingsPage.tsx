import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs.tsx';
import { apiFetch } from '../../lib/api.ts';
import { BOOKING_STATUSES, Booking, BookingStatus } from '../../types/index.ts';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
    apiFetch<{ bookings: Booking[] }>(`/api/admin/bookings${qs}`)
      .then((res) => setBookings(res.bookings))
      .catch((err) => toast.error(err.message || 'Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <DashboardLayout
      title="Platform Bookings"
      breadcrumb="Dashboard / Admin / Bookings"
    >
      <div className="space-y-6">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as 'all' | BookingStatus)}
        >
          <TabsList className="h-auto flex-wrap bg-transparent p-0">
            {(['all', ...BOOKING_STATUSES] as const).map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="capitalize rounded-full border px-4 py-2 text-xs font-medium data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Reveal delay={0.05}>
          <Card className="overflow-hidden">
            {loading ? (
              <div className="space-y-3 p-6" aria-busy="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-accent">
                  <ClipboardList className="size-6 text-accent-foreground" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-foreground">
                    No bookings found
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No bookings match this status filter.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Technician</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((b) => (
                    <TableRow key={b._id}>
                      <TableCell className="py-3 font-medium text-foreground">
                        {b.serviceTitle}
                      </TableCell>
                      <TableCell className="py-3 text-muted-foreground">
                        {b.customerName}
                      </TableCell>
                      <TableCell className="py-3 text-muted-foreground">
                        {b.technicianName}
                      </TableCell>
                      <TableCell className="py-3 tabular-nums text-muted-foreground">
                        {b.preferredDate}
                      </TableCell>
                      <TableCell className="py-3">
                        <StatusLabel status={b.status} />
                      </TableCell>
                      <TableCell className="py-3">
                        <StatusLabel status={b.paymentStatus} />
                      </TableCell>
                      <TableCell className="py-3 text-right tabular-nums font-semibold text-foreground">
                        ${(b.finalAmount ?? b.basePrice).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
