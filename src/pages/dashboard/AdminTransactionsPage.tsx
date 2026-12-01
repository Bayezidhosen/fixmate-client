import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Platform Total Verified Revenue
            </p>
            <p className="mt-1 text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {payments.length} completed payments
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3 animate-pulse">
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded" />
            </div>
          ) : payments.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-medium">Customer</th>
                    <th className="px-6 py-3 font-medium">Technician</th>
                    <th className="px-6 py-3 font-medium">Service</th>
                    <th className="px-6 py-3 font-medium">Transaction ID</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5 text-slate-900 dark:text-white font-medium">
                        {p.customerName}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {p.technicianName}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700 dark:text-slate-300">
                        {p.serviceTitle}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {p.transactionId}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-slate-500 dark:text-slate-400">
                        {format(new Date(p.paidAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-3.5 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                        ${p.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
