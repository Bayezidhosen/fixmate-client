import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Download, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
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
import { apiFetch, downloadInvoicePdf } from '../../lib/api.ts';
import { Payment } from '../../types/index.ts';

export function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ payments: Payment[] }>('/api/payments/my')
      .then((res) => setPayments(res.payments))
      .catch((err) => toast.error(err.message || 'Failed to load payment history.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Payment History"
      breadcrumb="Dashboard / Customer / Payments"
    >
      <Reveal>
        <Card className="overflow-hidden">
          <div className="border-b px-5 py-4 sm:px-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Verified Repair Transactions
            </h2>
            <p className="text-sm text-muted-foreground">
              Every completed payment recorded for your repair bookings.
            </p>
          </div>

          {loading ? (
            <div className="space-y-3 p-5 sm:p-6" aria-busy="true">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Receipt className="size-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold text-foreground">
                No payments yet
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                No completed payments recorded yet.
              </p>
            </div>
          ) : (
            <Table className="min-w-[760px]">
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-5 sm:px-6">Service</TableHead>
                  <TableHead>Technician</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="px-5 text-right sm:px-6">Invoice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="px-5 py-3 font-medium text-foreground sm:px-6">
                      {p.serviceTitle}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground">
                      {p.technicianName}
                    </TableCell>
                    <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                      {p.transactionId}
                    </TableCell>
                    <TableCell className="py-3 tabular-nums text-muted-foreground">
                      {format(new Date(p.paidAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="py-3 text-right font-semibold tabular-nums text-foreground">
                      ${p.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-right sm:px-6">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          downloadInvoicePdf(p).catch(() =>
                            toast.error('Could not generate the invoice PDF.')
                          )
                        }
                      >
                        <Download aria-hidden="true" />
                        PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </Reveal>
    </DashboardLayout>
  );
}
