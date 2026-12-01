import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Pencil, PlusCircle, Trash2, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { StatusLabel } from '../../components/StatusBadge.tsx';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog.tsx';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../components/ui/form.tsx';
import { Input } from '../../components/ui/input.tsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { Textarea } from '../../components/ui/textarea.tsx';
import { apiFetch } from '../../lib/api.ts';
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  Service,
  ServiceCategory,
  ServiceMode,
} from '../../types/index.ts';
import { cn } from '@/lib/utils';

const editServiceSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.'),
  category: z.enum(SERVICE_CATEGORIES, 'Choose a category.'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters.'),
  basePrice: z
    .string()
    .trim()
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      'Base price must be greater than zero.'
    ),
  estimatedDuration: z.string().trim().min(1, 'Estimated duration is required.'),
  serviceMode: z.enum(SERVICE_MODES, 'Choose a service mode.'),
  serviceArea: z.string().trim().min(1, 'Service area is required.'),
});

type EditServiceFormValues = z.infer<typeof editServiceSchema>;

export function TechnicianMyServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [busy, setBusy] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<ServiceCategory>('Smartphone');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editMode, setEditMode] = useState<ServiceMode>('Home Visit');
  const [editArea, setEditArea] = useState('');

  // The edit* state remains the source of truth for handleSaveEdit; RHF mirrors
  // it via `values` so the same validation rules render inline messages.
  const editForm = useForm<EditServiceFormValues>({
    resolver: zodResolver(editServiceSchema),
    values: {
      title: editTitle,
      category: editCategory,
      description: editDescription,
      basePrice: editPrice,
      estimatedDuration: editDuration,
      serviceMode: editMode,
      serviceArea: editArea,
    },
  });

  useEffect(() => {
    apiFetch<{ services: Service[] }>('/api/services/mine')
      .then((res) => setServices(res.services))
      .catch((err) => toast.error(err.message || 'Failed to load services.'))
      .finally(() => setLoading(false));
  }, []);

  const openEdit = (svc: Service) => {
    setEditing(svc);
    setEditTitle(svc.title);
    setEditCategory(svc.category);
    setEditDescription(svc.description);
    setEditPrice(String(svc.basePrice));
    setEditDuration(svc.estimatedDuration);
    setEditMode(svc.serviceMode);
    setEditArea(svc.serviceArea);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ service: Service }>(`/api/services/${editing._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle.trim(),
          category: editCategory,
          description: editDescription.trim(),
          basePrice: Number(editPrice),
          estimatedDuration: editDuration.trim(),
          serviceMode: editMode,
          serviceArea: editArea.trim(),
        }),
      });
      setServices((prev) =>
        prev.map((s) => (s._id === res.service._id ? res.service : s))
      );
      toast.success('Service updated and queued for admin re-approval.');
      setEditing(null);
    } catch (err: any) {
      toast.error(err.message || 'Could not update service.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailability = async (svc: Service) => {
    try {
      const res = await apiFetch<{ service: Service }>(`/api/services/${svc._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable: !svc.isAvailable }),
      });
      setServices((prev) =>
        prev.map((s) => (s._id === res.service._id ? res.service : s))
      );
      toast.success(
        res.service.isAvailable ? 'Service marked available.' : 'Service paused.'
      );
    } catch (err: any) {
      toast.error(err.message || 'Failed to update availability.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await apiFetch(`/api/services/${deleteTarget._id}`, { method: 'DELETE' });
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success('Service deleted.');
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete service.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      title="My Services"
      breadcrumb="Dashboard / Technician / My Services"
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm text-muted-foreground">
            Manage your listings. Note: editing service details resets approval status to
            Pending Review.
          </p>
          <Button asChild size="sm" className="shrink-0">
            <Link to="/dashboard/technician/add-service">
              <PlusCircle aria-hidden="true" />
              Add Service
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4" aria-busy="true">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-6 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent">
              <Wrench className="size-6 text-accent-foreground" aria-hidden="true" />
            </span>
            <p className="font-display text-lg font-semibold text-foreground">
              No services yet
            </p>
            <p className="text-sm text-muted-foreground">
              You haven't created any services yet.
            </p>
            <Button asChild size="sm" className="mt-2">
              <Link to="/dashboard/technician/add-service">Create First Service</Link>
            </Button>
          </div>
        ) : (
          <Reveal>
            <div className="space-y-4">
              {services.map((svc) => (
                <Card key={svc._id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <SafeImage
                          src={svc.image}
                          alt={svc.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{svc.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{svc.serviceMode}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold tabular-nums text-foreground">
                            ${svc.basePrice.toFixed(2)}
                          </span>
                        </div>
                        <h3 className="mt-1 truncate font-display text-base font-bold text-foreground">
                          {svc.title}
                        </h3>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          <StatusLabel status={svc.approvalStatus} />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAvailability(svc)}
                            className={cn(
                              'h-7 px-2.5 text-xs',
                              svc.isAvailable
                                ? 'border-success/40 text-success hover:bg-success/10'
                                : 'text-muted-foreground'
                            )}
                          >
                            {svc.isAvailable ? 'Available: On' : 'Available: Paused'}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(svc)}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteTarget(svc)}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {/* Edit Modal */}
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
            <DialogDescription className="text-warning">
              Saving edits resets this service's approval status to Pending Review.
            </DialogDescription>
          </DialogHeader>

          <Form {...editForm}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void editForm.handleSubmit(() => handleSaveEdit(e))(e);
              }}
              className="space-y-4"
              noValidate
            >
              <FormField
                control={editForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => {
                          field.onChange(e);
                          setEditTitle(e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  control={editForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          field.onChange(v);
                          setEditCategory(v as ServiceCategory);
                        }}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SERVICE_CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="serviceMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mode</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          field.onChange(v);
                          setEditMode(v as ServiceMode);
                        }}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SERVICE_MODES.map((m) => (
                            <SelectItem key={m} value={m}>
                              {m}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FormField
                  control={editForm.control}
                  name="basePrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base Price ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          required
                          min={1}
                          step="0.01"
                          className="tabular-nums"
                          value={editPrice}
                          onChange={(e) => {
                            field.onChange(e);
                            setEditPrice(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="estimatedDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          required
                          value={editDuration}
                          onChange={(e) => {
                            field.onChange(e);
                            setEditDuration(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="serviceArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Area</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          required
                          value={editArea}
                          onChange={(e) => {
                            field.onChange(e);
                            setEditArea(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        required
                        minLength={20}
                        value={editDescription}
                        onChange={(e) => {
                          field.onChange(e);
                          setEditDescription(e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Service?</AlertDialogTitle>
              <AlertDialogDescription>
                Permanently remove{' '}
                <span className="font-semibold text-foreground">{deleteTarget.title}</span>{' '}
                from your offerings?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={busy}
                onClick={handleDelete}
              >
                {busy ? 'Deleting...' : 'Delete Service'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </DashboardLayout>
  );
}
