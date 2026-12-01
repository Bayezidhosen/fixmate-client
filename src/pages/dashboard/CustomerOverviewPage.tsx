import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { Button } from '../../components/ui/button.tsx';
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
import { apiFetch } from '../../lib/api.ts';
import { Booking } from '../../types/index.ts';

export function CustomerOverviewPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ bookings: Booking[] }>('/api/bookings/my')
      .then((res) => setBookings(res.bookings))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalRequests = bookings.length;
  const activeJobs = bookings.filter((b) =>
    ['requested', 'accepted', 'in-progress'].includes(b.status)
  ).length;
  const completedJobs = bookings.filter((b) => b.status === 'completed').length;

  return (
    <DashboardLayout
      title="Customer Overview"
      breadcrumb="Dashboard / Customer"
    >
      <div className="space-y-6">
        {/* KPI Strip */}
        <Reveal className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Total Requests
                </p>
                <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {loading ? '—' : totalRequests}
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <ClipboardList className="size-5" aria-hidden="true" />
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Active Jobs
                </p>
                <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {loading ? '—' : activeJobs}
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Wrench className="size-5" aria-hidden="true" />
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Completed Jobs
                </p>
                <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {loading ? '—' : completedJobs}
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
            </div>
          </Card>
        </Reveal>

        {/* Recent Bookings */}
        <Reveal delay={0.08}>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Recent Repair Requests
                </h2>
                <p className="text-sm text-muted-foreground">
                  Your five most recent repair jobs.
                </p>
              </div>
              <Button variant="link" size="sm" className="px-0" asChild>
                <Link to="/dashboard/customer/bookings">
                  Manage all
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {loading ? (
              <div className="space-y-3 p-5 sm:p-6" aria-busy="true">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <ClipboardList className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-lg font-semibold text-foreground">
                  You haven't requested any repairs yet.
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Find a verified technician and book your first repair in minutes.
                </p>
                <Button asChild className="mt-5">
                  <Link to="/services">Browse Services</Link>
                </Button>
              </div>
            ) : (
              <Table className="min-w-[640px]">
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-5 sm:px-6">Service</TableHead>
                    <TableHead>Technician</TableHead>
                    <TableHead>Preferred Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="px-5 text-right sm:px-6">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.slice(0, 5).map((b) => (
                    <TableRow key={b._id}>
                      <TableCell className="px-5 py-3 font-medium text-foreground sm:px-6">
                        {b.serviceTitle}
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
                      <TableCell className="px-5 py-3 text-right font-semibold tabular-nums text-foreground sm:px-6">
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
