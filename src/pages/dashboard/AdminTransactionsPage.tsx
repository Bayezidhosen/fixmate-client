import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { DollarSign, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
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
import { Payment } from '../../types/index.ts';

export function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ payments: Payment[]; totalRevenue: number }>('/api/admin/payments')
      .then((res) => {
        setPayments(res.payments);
        setTotalRevenue(res.totalRevenue);
      })
      .catch((err) => toast.error(err.message || 'Failed to load transactions.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Transactions & Revenue"
      breadcrumb="Dashboard / Admin / Transactions"
    >
      <div className="space-y-6">
        <Reveal delay={0.05}>
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                  aria-hidden="true"
                >
                  <DollarSign className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Platform Total Verified Revenue
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-success">
                    {loading ? '—' : `$${totalRevenue.toFixed(2)}`}
                  </p>
                </div>
              </div>
              <p className="font-mono text-xs tabular-nums text-muted-foreground">
                {payments.length} completed payments
              </p>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={0.05}>
          <Card className="overflow-hidden">
            {loading ? (
              <div className="space-y-3 p-6" aria-busy="true">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-accent">
                  <Receipt className="size-6 text-accent-foreground" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold text-foreground">
                    No transactions yet
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No transactions recorded yet.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Technician</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="py-3 font-medium text-foreground">
                        {p.customerName}
                      </TableCell>
                      <TableCell className="py-3 text-muted-foreground">
                        {p.technicianName}
                      </TableCell>
                      <TableCell className="py-3 text-foreground">
                        {p.serviceTitle}
                      </TableCell>
                      <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                        {p.transactionId}
                      </TableCell>
                      <TableCell className="py-3 tabular-nums text-muted-foreground">
                        {format(new Date(p.paidAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="py-3 text-right tabular-nums font-semibold text-success">
                        ${p.amount.toFixed(2)}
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
