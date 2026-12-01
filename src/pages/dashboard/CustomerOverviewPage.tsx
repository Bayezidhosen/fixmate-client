import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Wrench, CheckCircle2, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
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
      <div className="space-y-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-medium">Total Requests</span>
              <ClipboardList className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
              {loading ? '—' : totalRequests}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-medium">Active Jobs</span>
              <Wrench className="w-4 h-4 text-amber-500" />
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
              {loading ? '—' : activeJobs}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-medium">Completed Jobs</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
              {loading ? '—' : completedJobs}
            </p>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Recent Repair Requests
            </h2>
            <Link
              to="/dashboard/customer/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3 animate-pulse">
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You haven't requested any repairs yet.
              </p>
              <Link
                to="/services"
                className="mt-4 inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
              >
                Browse Services
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-medium">Service</th>
                    <th className="px-6 py-3 font-medium">Technician</th>
                    <th className="px-6 py-3 font-medium">Preferred Date</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                        {b.serviceTitle}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {b.technicianName}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-slate-600 dark:text-slate-400">
                        {b.preferredDate}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusLabel status={b.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right tabular-nums font-medium text-slate-900 dark:text-white">
                        ${(b.finalAmount ?? b.basePrice).toFixed(2)}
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
