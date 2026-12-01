import { useEffect, useState } from 'react';
import { Users, Wrench, Clock, ClipboardList, DollarSign } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { apiFetch } from '../../lib/api.ts';

interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalTechnicians: number;
    pendingServices: number;
    totalBookings: number;
    totalRevenue: number;
  };
  bookingsByStatus: Array<{ status: string; count: number }>;
  categoryBreakdown: Array<{
    category: string;
    services: number;
    bookings: number;
    revenue: number;
  }>;
}

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminOverviewData>('/api/admin/overview')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: 'Total Users', value: data?.metrics.totalUsers ?? '—', icon: Users },
    { label: 'Technicians', value: data?.metrics.totalTechnicians ?? '—', icon: Wrench },
    { label: 'Pending Services', value: data?.metrics.pendingServices ?? '—', icon: Clock },
    { label: 'Total Bookings', value: data?.metrics.totalBookings ?? '—', icon: ClipboardList },
    {
      label: 'Total Revenue',
      value: data ? `$${data.metrics.totalRevenue.toFixed(2)}` : '—',
      icon: DollarSign,
    },
  ];

  return (
    <DashboardLayout
      title="Admin Analytics Overview"
      breadcrumb="Dashboard / Admin"
    >
      <div className="space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="text-xs font-medium">{item.label}</span>
                  <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="mt-2.5 text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  {loading ? '—' : item.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white mb-1">
              Services &amp; Bookings by Category
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Live breakdown across the 7 hardware categories
            </p>
            <div className="h-72 w-full">
              {data ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryBreakdown} margin={{ top: 8, right: 8, left: -16, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                      height={54}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="services" name="Services" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="bookings" name="Bookings" fill="#0F172A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
              )}
            </div>
          </div>

          {/* Booking Status Pipeline Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white mb-1">
              Booking Pipeline Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Active and completed repair jobs by status
            </p>
            <div className="h-72 w-full">
              {data ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.bookingsByStatus} margin={{ top: 8, right: 8, left: -16, bottom: 12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Bookings" fill="#16A34A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
