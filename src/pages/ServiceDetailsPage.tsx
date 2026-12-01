import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  Star,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { Service } from '../types/index.ts';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.tsx';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../components/ui/form.tsx';
import { Input } from '../components/ui/input.tsx';
import { Skeleton } from '../components/ui/skeleton.tsx';
import { Textarea } from '../components/ui/textarea.tsx';
import { Reveal } from '../components/Reveal.tsx';

interface ServiceDetailsResponse {
  service: Service;
  technician: {
    name: string;
    email: string;
    image: string;
    area: string;
    bio: string;
  };
  reviews: Array<{
    _id: string;
    customerName: string;
    rating: number;
    comment: string;
    reviewedAt: string;
  }>;
}

const bookingSchema = z.object({
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Enter a valid contact number.')
    .max(30, 'That number looks too long.'),
  preferredDate: z
    .string()
    .min(1, 'Choose a preferred date.')
    .refine((v) => v >= new Date().toISOString().split('T')[0], 'Date cannot be in the past.'),
  address: z.string().trim().min(6, 'Enter the full service address.'),
  problemDescription: z
    .string()
    .trim()
    .min(20, 'Describe the problem in at least 20 characters.'),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [details, setDetails] = useState<ServiceDetailsResponse | null>(null);
  const [related, setRelated] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: 'onBlur',
    defaultValues: {
      customerPhone: '',
      preferredDate: '',
      address: '',
      problemDescription: '',
    },
  });

  // Pre-fill contact details from the signed-in customer profile.
  useEffect(() => {
    if (!user) return;
    const current = form.getValues();
    form.reset({
      customerPhone: current.customerPhone || user.phone || '',
      preferredDate: current.preferredDate,
      address: current.address || user.area || '',
      problemDescription: current.problemDescription,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiFetch<ServiceDetailsResponse>(`/api/services/${id}`)
      .then((res) => {
        if (active) setDetails(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Service not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Related services from the same category (public catalog = approved + available only).
  useEffect(() => {
    if (!details) return;
    let active = true;
    const qs = new URLSearchParams({
      category: details.service.category,
      limit: '6',
      sort: 'newest',
    });
    apiFetch<{ services: Service[] }>(`/api/services?${qs.toString()}`)
      .then((res) => {
        if (active) setRelated(res.services.filter((s) => s._id !== id).slice(0, 3));
      })
      .catch(() => {
        // Related services are optional — silently ignore.
      });
    return () => {
      active = false;
    };
  }, [details, id]);

  const handleBookingSubmit = form.handleSubmit(async (values) => {
    if (!id) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: id,
          customerPhone: values.customerPhone.trim(),
          address: values.address.trim(),
          preferredDate: values.preferredDate,
          problemDescription: values.problemDescription.trim(),
        }),
      });
      toast.success('Repair request submitted! Track it in your dashboard.');
      navigate('/dashboard/customer/bookings');
    } catch (err: any) {
      toast.error(err.message || 'Could not submit repair request.');
    } finally {
      setSubmitting(false);
    }
  });

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        <div className="container-page py-6 sm:py-8">
          <Link
            to="/services"
            className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            Back to Services
          </Link>
        </div>

        {loading ? (
          <div className="container-page grid grid-cols-1 gap-8 pb-16 lg:grid-cols-12" aria-busy="true">
            <div className="space-y-5 lg:col-span-7">
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-9 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-[420px] w-full rounded-2xl" />
            </div>
          </div>
        ) : error || !details ? (
          <div className="container-page pb-20">
            <div className="mx-auto max-w-lg rounded-xl border bg-card px-6 py-16 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10">
                <ShieldAlert className="size-6 text-destructive" aria-hidden="true" />
              </span>
              <h1 className="mt-5 font-display text-xl font-bold text-foreground">
                Service Unavailable
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {error || 'The requested repair service could not be found.'}
              </p>
              <Button className="mt-6" asChild>
                <Link to="/services">Browse available services</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="container-page grid grid-cols-1 gap-10 pb-16 lg:grid-cols-12">
              {/* Left column */}
              <div className="space-y-8 lg:col-span-7">
                <Reveal>
                  <div className="overflow-hidden rounded-2xl border bg-muted shadow-[0_24px_60px_-42px_rgba(15,23,42,0.6)]">
                    <SafeImage
                      src={details.service.image}
                      alt={details.service.title}
                      fallbackLabel={details.service.category}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                </Reveal>

                <Reveal delay={0.05}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">{details.service.category}</Badge>
                    <Badge variant="secondary">{details.service.serviceMode}</Badge>
                    <Badge variant="success">
                      <CheckCircle2 aria-hidden="true" />
                      Available now
                    </Badge>
                  </div>

                  <h1 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    {details.service.title}
                  </h1>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      { icon: Clock, label: 'Estimated duration', value: details.service.estimatedDuration },
                      { icon: MapPin, label: 'Service area', value: details.service.serviceArea },
                      { icon: Wrench, label: 'Service mode', value: details.service.serviceMode },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl border bg-card p-4">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <item.icon className="size-3.5 text-primary" aria-hidden="true" />
                          {item.label}
                        </div>
                        <p className="mt-1.5 truncate text-sm font-semibold text-foreground">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 border-t pt-6">
                    <h2 className="font-display text-base font-semibold text-foreground">
                      What is included
                    </h2>
                    <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {details.service.description}
                    </p>
                  </div>
                </Reveal>

                {/* Technician profile */}
                <Reveal delay={0.05}>
                  <Card>
                    <CardHeader className="flex-row items-start gap-4 space-y-0">
                      {details.technician.image ? (
                        <SafeImage
                          src={details.technician.image}
                          alt={details.technician.name}
                          className="size-14 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold uppercase text-primary-foreground">
                          {details.technician.name.slice(0, 2)}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-primary">
                          Assigned verified technician
                        </p>
                        <CardTitle className="mt-1 truncate">{details.technician.name}</CardTitle>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Coverage: {details.technician.area || details.service.serviceArea}
                        </p>
                      </div>
                      <Badge variant="success">Verified</Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {details.technician.bio ||
                          'Certified FixMate repair specialist following transparent inspection and post-completion billing standards.'}
                      </p>
                    </CardContent>
                  </Card>
                </Reveal>

                {/* Reviews */}
                {details.reviews.length > 0 && (
                  <Reveal delay={0.05}>
                    <h2 className="font-display text-lg font-bold text-foreground">
                      Verified reviews ({details.reviews.length})
                    </h2>
                    <div className="mt-4 space-y-4">
                      {details.reviews.map((rev) => (
                        <figure key={rev._id} className="rounded-xl border bg-card p-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-foreground">
                              {rev.customerName}
                            </span>
                            <span
                              className="flex items-center gap-1 text-warning"
                              aria-label={`${rev.rating} out of 5 stars`}
                            >
                              {Array.from({ length: rev.rating }).map((_, idx) => (
                                <Star key={idx} className="size-3.5 fill-current" aria-hidden="true" />
                              ))}
                            </span>
                          </div>
                          <blockquote className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                            {rev.comment}
                          </blockquote>
                        </figure>
                      ))}
                    </div>
                  </Reveal>
                )}
              </div>

              {/* Right column: price + booking */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
                <Card className="overflow-hidden">
                  <CardContent className="p-6 sm:p-7">
                    <div className="flex items-baseline justify-between border-b pb-5">
                      <div>
                        <p className="text-xs text-muted-foreground">Starting base price</p>
                        <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-foreground">
                          ${details.service.basePrice.toFixed(2)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        Pay after repair
                      </span>
                    </div>

                    {authLoading ? (
                      <div className="py-10 text-center text-sm text-muted-foreground" role="status">
                        Checking session…
                      </div>
                    ) : !user ? (
                      <div className="pt-6 text-center">
                        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent">
                          <Wrench className="size-5 text-accent-foreground" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 font-display text-base font-semibold text-foreground">
                          Sign in to request this repair
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Customer accounts can submit repair dates, track live status updates, and
                          pay after completion.
                        </p>
                        <Button
                          size="lg"
                          className="mt-5 w-full"
                          onClick={() =>
                            navigate(`/sign-in?redirect=${encodeURIComponent(`/services/${id}`)}`)
                          }
                        >
                          Sign in to request repair
                        </Button>
                      </div>
                    ) : user.role !== 'customer' ? (
                      <div className="pt-6">
                        <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
                          <ShieldAlert
                            className="mt-0.5 size-5 shrink-0 text-warning"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              Customer account required
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              You are signed in as a{' '}
                              <span className="font-semibold capitalize">{user.role}</span>. Only
                              customer accounts can submit repair requests.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Form {...form}>
                        <form onSubmit={handleBookingSubmit} className="space-y-4 pt-6">
                          <h2 className="font-display text-base font-semibold text-foreground">
                            Request repair appointment
                          </h2>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="booking-name"
                                className="mb-1 block text-xs font-medium text-muted-foreground"
                              >
                                Your name
                              </label>
                              <Input id="booking-name" value={user.name} readOnly className="bg-muted text-muted-foreground" />
                            </div>
                            <div>
                              <label
                                htmlFor="booking-email"
                                className="mb-1 block text-xs font-medium text-muted-foreground"
                              >
                                Your email
                              </label>
                              <Input
                                id="booking-email"
                                type="email"
                                value={user.email}
                                readOnly
                                className="bg-muted text-muted-foreground"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                              control={form.control}
                              name="customerPhone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Phone number *</FormLabel>
                                  <FormControl>
                                    <Input type="tel" placeholder="+1 (555) 234-5678" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="preferredDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Preferred date *</FormLabel>
                                  <FormControl>
                                    <Input type="date" min={todayStr} {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Service address *</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Street address, apartment/unit, neighborhood"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="problemDescription"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Problem description *</FormLabel>
                                <FormControl>
                                  <Textarea
                                    rows={4}
                                    placeholder="Describe device model, symptoms, error codes, or when the issue started..."
                                    {...field}
                                  />
                                </FormControl>
                                <p className="text-xs tabular-nums text-muted-foreground">
                                  {field.value.trim().length} / 20 characters minimum
                                </p>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                            {submitting ? 'Submitting request…' : 'Request repair'}
                          </Button>
                        </form>
                      </Form>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Related services */}
            {related.length > 0 && (
              <section className="border-t bg-card">
                <div className="container-page py-14">
                  <Reveal className="mb-7 flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                        Related {details.service.category} services
                      </h2>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        More approved services in the same category.
                      </p>
                    </div>
                    <Link
                      to={`/services?category=${encodeURIComponent(details.service.category)}`}
                      className="group hidden items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:inline-flex"
                    >
                      View all
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Reveal>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {related.map((svc) => (
                      <ServiceCard key={svc._id} service={svc} />
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
