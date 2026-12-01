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
import { Reveal } from '../../components/Reveal.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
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
      valueClassName: 'text-success',
    },
  ];

  const tooltipStyle = {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    color: 'var(--foreground)',
    fontSize: 12,
  } as const;

  return (
    <DashboardLayout
      title="Admin Analytics Overview"
      breadcrumb="Dashboard / Admin"
    >
      <div className="space-y-8">
        <Reveal delay={0.05}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {item.label}
                      </p>
                      <p
                        className={`mt-2.5 font-display text-2xl font-extrabold tabular-nums text-foreground ${
                          item.valueClassName ?? ''
                        }`}
                      >
                        {loading ? '—' : item.value}
                      </p>
                    </div>
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                      aria-hidden="true"
                    >
                      <Icon className="size-5" />
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Category Breakdown Chart */}
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                Services &amp; Bookings by Category
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Live breakdown across the 7 hardware categories
              </p>
              <div className="mt-5 h-[300px] w-full" aria-busy={loading}>
                {data ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.categoryBreakdown} margin={{ top: 8, right: 8, left: -16, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="category"
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={54}
                        axisLine={{ stroke: 'var(--border)' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: 'var(--muted-foreground)' }}
                        itemStyle={{ color: 'var(--foreground)' }}
                        cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                      />
                      <Bar dataKey="services" name="Services" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="bookings" name="Bookings" fill="var(--muted-foreground)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Skeleton className="h-full w-full rounded-lg" />
                )}
              </div>
            </Card>

            {/* Booking Status Pipeline Chart */}
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                Booking Pipeline Distribution
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Active and completed repair jobs by status
              </p>
              <div className="mt-5 h-[300px] w-full" aria-busy={loading}>
                {data ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.bookingsByStatus} margin={{ top: 8, right: 8, left: -16, bottom: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="status"
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={{ stroke: 'var(--border)' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={{ color: 'var(--muted-foreground)' }}
                        itemStyle={{ color: 'var(--foreground)' }}
                        cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                      />
                      <Bar dataKey="count" name="Bookings" fill="var(--success)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Skeleton className="h-full w-full rounded-lg" />
                )}
              </div>
            </Card>
          </div>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
