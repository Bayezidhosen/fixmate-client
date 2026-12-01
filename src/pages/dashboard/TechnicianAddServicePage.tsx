import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/DashboardLayout.tsx';
import { Reveal } from '../../components/Reveal.tsx';
import { SafeImage } from '../../components/SafeImage.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader } from '../../components/ui/card.tsx';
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
import { Textarea } from '../../components/ui/textarea.tsx';
import { apiFetch, uploadImageFile } from '../../lib/api.ts';
import {
  CATEGORY_DEFAULT_IMAGES,
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  ServiceCategory,
} from '../../types/index.ts';
import { cn } from '@/lib/utils';

const addServiceSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters.'),
  category: z.enum(SERVICE_CATEGORIES),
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
  serviceMode: z.enum(SERVICE_MODES),
  serviceArea: z.string().trim().min(1, 'Service area is required.'),
});

type AddServiceFormValues = z.infer<typeof addServiceSchema>;

export function TechnicianAddServicePage() {
  const navigate = useNavigate();

  const [image, setImage] = useState<string>(CATEGORY_DEFAULT_IMAGES['Smartphone']);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<AddServiceFormValues>({
    resolver: zodResolver(addServiceSchema),
    defaultValues: {
      title: '',
      category: 'Smartphone',
      description: '',
      basePrice: '',
      estimatedDuration: '60 mins',
      serviceMode: 'Home Visit',
      serviceArea: '',
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setImage(res.url);
      toast.success(`Image uploaded (${res.provider}).`);
    } catch (err: any) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values: AddServiceFormValues) => {
    const numericPrice = Number(values.basePrice);
    setSubmitting(true);
    try {
      await apiFetch('/api/services', {
        method: 'POST',
        body: JSON.stringify({
          title: values.title.trim(),
          category: values.category,
          description: values.description.trim(),
          basePrice: numericPrice,
          estimatedDuration: values.estimatedDuration.trim(),
          serviceMode: values.serviceMode,
          serviceArea: values.serviceArea.trim(),
          image,
        }),
      });
      toast.success('Service submitted! It is now pending admin approval.');
      navigate('/dashboard/technician/my-services');
    } catch (err: any) {
      toast.error(err.message || 'Could not create service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInvalid = (errors: FieldErrors<AddServiceFormValues>) => {
    if (errors.description) {
      toast.error('Description must be at least 20 characters.');
    } else if (errors.basePrice) {
      toast.error('Base price must be greater than zero.');
    }
  };

  return (
    <DashboardLayout
      title="Add Repair Service"
      breadcrumb="Dashboard / Technician / Add Service"
    >
      <Reveal>
        <Card className="max-w-3xl">
          <CardHeader className="border-b">
            <p className="text-sm text-muted-foreground">
              New services enter the admin review queue with status{' '}
              <span className="font-semibold text-warning">Pending Review</span> before
              appearing in public search.
            </p>
          </CardHeader>

          <CardContent className="pt-6">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit, handleInvalid)}
                className="space-y-5"
                noValidate
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Service Title{' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          required
                          minLength={4}
                          placeholder="e.g., Split AC Deep Jet-Wash & Pressure Calibration"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Category{' '}
                          <span aria-hidden="true" className="text-destructive">
                            *
                          </span>
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(v) => {
                            field.onChange(v);
                            const nextCat = v as ServiceCategory;
                            if (Object.values(CATEGORY_DEFAULT_IMAGES).includes(image)) {
                              setImage(CATEGORY_DEFAULT_IMAGES[nextCat]);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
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
                    control={form.control}
                    name="serviceMode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Service Mode{' '}
                          <span aria-hidden="true" className="text-destructive">
                            *
                          </span>
                        </FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a mode" />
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="basePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Base Price (USD){' '}
                          <span aria-hidden="true" className="text-destructive">
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            required
                            min={1}
                            step="0.01"
                            placeholder="95.00"
                            className="tabular-nums"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="estimatedDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Estimated Duration{' '}
                          <span aria-hidden="true" className="text-destructive">
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input type="text" required placeholder="60 mins" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="serviceArea"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Service Area{' '}
                          <span aria-hidden="true" className="text-destructive">
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            required
                            placeholder="Downtown & Midtown"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Description (min 20 characters){' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          required
                          placeholder="Detail the diagnostic checks, parts covered, and safety guarantees..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Image Upload */}
                <div className="space-y-2 pt-2">
                  <p className="text-sm font-medium text-foreground">
                    Service Cover Photo{' '}
                    <span aria-hidden="true" className="text-destructive">
                      *
                    </span>
                  </p>
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-xl border bg-muted">
                      <SafeImage
                        src={image}
                        alt="Service preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        asChild
                        className={cn(
                          'cursor-pointer',
                          uploading && 'pointer-events-none opacity-55'
                        )}
                      >
                        <label>
                          <Upload aria-hidden="true" />
                          <span>{uploading ? 'Uploading image...' : 'Upload Custom Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageUpload}
                            disabled={uploading}
                            className="sr-only"
                          />
                        </label>
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Uses category workshop photo by default, or upload JPEG/PNG/WEBP
                        (max 5 MB) via ImgBB.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3">
                  <Button
                    type="submit"
                    disabled={submitting || uploading}
                    className="w-full sm:w-auto"
                  >
                    {submitting ? 'Submitting Service...' : 'Submit for Approval'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Reveal>
    </DashboardLayout>
  );
}
