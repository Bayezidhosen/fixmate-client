import { useEffect, useState } from 'react';
import { Check, Inbox, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../components/ui/alert-dialog.tsx';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs.tsx';
import { apiFetch } from '../../lib/api.ts';
import { ApprovalStatus, Service } from '../../types/index.ts';
import { cn } from '@/lib/utils';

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
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as 'all' | ApprovalStatus)}
        >
          <TabsList className="h-auto flex-wrap bg-transparent p-0">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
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

        {loading ? (
          <div className="space-y-4" aria-busy="true">
            {[0, 1].map((idx) => (
              <Card key={idx} className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-20 w-24 shrink-0 rounded-lg" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-40" />
                      <Skeleton className="h-5 w-56" />
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-24" />
                    <Skeleton className="h-9 w-24" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-card px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent">
              <Inbox className="size-6 text-accent-foreground" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-foreground">
                No services found
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                No services match the selected filter.
              </p>
            </div>
          </div>
        ) : (
          <Reveal delay={0.05}>
            <div className="space-y-4">
              {services.map((svc) => (
                <div key={svc._id}>
                  <Card className="p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <SafeImage
                            src={svc.image}
                            alt={svc.title}
                            className="h-full w-full object-cover"
                            fallbackLabel={svc.category}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>{svc.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>Tech: {svc.technicianName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-semibold text-foreground">
                              ${svc.basePrice.toFixed(2)}
                            </span>
                          </div>
                          <h3 className="mt-1 truncate font-display text-base font-semibold text-foreground">
                            {svc.title}
                          </h3>
                          <div className="mt-2">
                            <StatusLabel status={svc.approvalStatus} />
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {svc.approvalStatus !== 'approved' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                variant="success"
                                size="sm"
                                disabled={busyId === svc._id}
                              >
                                <Check aria-hidden="true" />
                                Approve
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Approve this service?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will set the approval status to Approved for
                                  &ldquo;{svc.title}&rdquo;.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  disabled={busyId === svc._id}
                                  className={cn(buttonVariants({ variant: 'success' }))}
                                  onClick={() => handleApproval(svc._id, 'approved')}
                                >
                                  Approve
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                        {svc.approvalStatus !== 'rejected' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={busyId === svc._id}
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <X aria-hidden="true" />
                                Reject
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reject this service?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will set the approval status to Rejected for
                                  &ldquo;{svc.title}&rdquo;. This can be changed later from
                                  this list.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  disabled={busyId === svc._id}
                                  className={cn(buttonVariants({ variant: 'destructive' }))}
                                  onClick={() => handleApproval(svc._id, 'rejected')}
                                >
                                  Reject
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </DashboardLayout>
  );
}
