import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { apiFetch } from '../../lib/api.ts';
import { ApprovalStatus, Service } from '../../types/index.ts';

export function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [filter, setFilter] = useState<'all' | ApprovalStatus>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const qs = filter === 'all' ? '' : `?status=${filter}`;
    apiFetch<{ services: Service[] }>(`/api/admin/services${qs}`)
      .then((res) => setServices(res.services))
      .catch((err) => toast.error(err.message || 'Failed to load services.'))
      .finally(() => setLoading(false));
  }, [filter]);

  const handleApproval = async (id: string, approvalStatus: 'approved' | 'rejected') => {
    setBusyId(id);
    try {
      const res = await apiFetch<{ service: Service }>(`/api/admin/services/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      });
      setServices((prev) =>
        prev.map((s) => (s._id === res.service._id ? res.service : s))
      );
      toast.success(`Service ${approvalStatus}.`);
    } catch (err: any) {
      toast.error(err.message || 'Could not update approval.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout
      title="Service Approvals"
      breadcrumb="Dashboard / Admin / Services"
    >
      <div className="space-y-6">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 bg-white dark:bg-slate-900 rounded-xl" />
            <div className="h-28 bg-white dark:bg-slate-900 rounded-xl" />
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-sm text-slate-600 dark:text-slate-400">
            No services match the selected filter.
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((svc) => (
              <div
                key={svc._id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <SafeImage
                      src={svc.image}
                      alt={svc.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{svc.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Tech: {svc.technicianName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                        ${svc.basePrice.toFixed(2)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-display font-bold text-slate-900 dark:text-white truncate">
                      {svc.title}
                    </h3>
                    <div className="mt-2">
                      <StatusLabel status={svc.approvalStatus} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {svc.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyId === svc._id}
                      onClick={() => handleApproval(svc._id, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {svc.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busyId === svc._id}
                      onClick={() => handleApproval(svc._id, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-medium"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
