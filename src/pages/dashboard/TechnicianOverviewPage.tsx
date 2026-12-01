import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Inbox, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader } from '../../components/ui/card.tsx';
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
import { Booking, Service } from '../../types/index.ts';

export function TechnicianOverviewPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ services: Service[] }>('/api/services/mine'),
      apiFetch<{ bookings: Booking[] }>('/api/bookings/technician'),
    ])
      .then(([svcRes, bkRes]) => {
        setServices(svcRes.services);
        setBookings(bkRes.bookings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalServices = services.length;
  const approvedServices = services.filter((s) => s.approvalStatus === 'approved').length;
  const pendingRequests = bookings.filter((b) => b.status === 'requested').length;

  const statCards = [
    { label: 'Total Services', value: loading ? '—' : totalServices, Icon: Wrench },
    { label: 'Approved Services', value: loading ? '—' : approvedServices, Icon: CheckCircle2 },
    { label: 'Pending Requests', value: loading ? '—' : pendingRequests, Icon: Inbox },
  ];

  return (
    <DashboardLayout
      title="Technician Overview"
      breadcrumb="Dashboard / Technician"
    >
      <div className="space-y-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {statCards.map(({ label, value, Icon }) => (
              <Card key={label} className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {value}
                </p>
              </Card>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b">
              <h2 className="font-display text-lg font-bold text-foreground">
                Incoming Repair Queue
              </h2>
              <Button variant="ghost" size="sm" asChild className="text-primary">
                <Link to="/dashboard/technician/requests">
                  Manage queue
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-3 p-6" aria-busy="true">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              ) : bookings.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-accent">
                    <Inbox className="size-6 text-accent-foreground" aria-hidden="true" />
                  </span>
                  <p className="font-display text-lg font-semibold text-foreground">
                    Queue is empty
                  </p>
                  <p className="text-sm text-muted-foreground">
                    No repair requests assigned to you yet.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">Service</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Preferred Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-6 text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.slice(0, 6).map((b) => (
                      <TableRow key={b._id}>
                        <TableCell className="pl-6 font-medium text-foreground">
                          {b.serviceTitle}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {b.customerName}
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                          {b.preferredDate}
                        </TableCell>
                        <TableCell>
                          <StatusLabel status={b.status} />
                        </TableCell>
                        <TableCell className="pr-6 text-right font-medium tabular-nums text-foreground">
                          ${(b.finalAmount ?? b.basePrice).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
