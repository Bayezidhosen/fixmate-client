import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  CreditCard,
  DollarSign,
  Laptop,
  MessageSquareQuote,
  Search,
  ShieldCheck,
  Star,
  Wallet,
  Waves,
  Wind,
  Wrench,
  Zap,
  Smartphone,
  Refrigerator,
  Tv,
  Lock,
  Activity,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Reveal, stagger, fadeUp } from '../components/Reveal.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Input } from '../components/ui/input.tsx';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion.tsx';
import { apiFetch } from '../lib/api.ts';
import {
  HERO_WORKSHOP_IMAGE,
  SERVICE_CATEGORIES,
  Service,
  ServiceCategory,
} from '../types/index.ts';
import { motion, useReducedMotion } from 'motion/react';

interface StatsResponse {
  approvedServicesCount: number;
  verifiedTechniciansCount: number;
  completedRepairsCount: number;
  registeredCustomersCount: number;
  categoryCounts: Record<string, number>;
  testimonials: Array<{
    _id: string;
    customerName: string;
    serviceTitle: string;
    category: string;
    technicianName: string;
    rating: number;
    comment: string;
    reviewedAt: string;
  }>;
}

const CATEGORY_ICONS: Record<ServiceCategory, LucideIcon> = {
  Smartphone,
  'Laptop & PC': Laptop,
  AC: Wind,
  Refrigerator,
  TV: Tv,
  'Washing Machine': Waves,
  Electrical: Zap,
};

const FAQS = [
  {
    q: 'How does FixMate price a repair?',
    a: 'Every listing shows a transparent base price set by the technician. The final amount is confirmed by your technician when the work is completed, and you review it before paying — nothing is charged up front.',
  },
  {
    q: 'When do I actually pay?',
    a: 'Only after your repair is marked completed. Payment is unlocked at that point through Stripe Checkout, and a downloadable PDF invoice is generated for every transaction.',
  },
  {
    q: 'Are technicians vetted?',
    a: 'Yes. Every service listing passes manual admin review before it appears in the public catalog, and technician profiles show the coverage area and bio you can read before booking.',
  },
  {
    q: 'Can I track the repair progress?',
    a: 'Every booking carries a timestamped status timeline — requested, accepted, in progress, completed — visible from your customer dashboard, including any technician notes.',
  },
  {
    q: 'What if I need to cancel?',
    a: 'You can cancel a booking while it is still in the requested state, directly from My Bookings. The technician is notified immediately.',
  },
];

export function HomePage() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState<Service[]>([]);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ services: Service[] }>('/api/services?limit=6&sort=newest'),
      apiFetch<StatsResponse>('/api/services/stats'),
    ])
      .then(([svcRes, statsRes]) => {
        if (!active) return;
        setFeatured(svcRes.services);
        setStats(statsRes);
      })
      .catch(() => {
        // Handled via empty fallback UI
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/services?search=${encodeURIComponent(q)}` : '/services');
  };

  const statItems: Array<{ value: number | string; label: string }> = stats
    ? [
        { value: stats.approvedServicesCount, label: 'Approved repair services' },
        { value: stats.verifiedTechniciansCount, label: 'Active verified technicians' },
        { value: stats.completedRepairsCount, label: 'Completed repairs logged' },
        { value: stats.registeredCustomersCount, label: 'Registered customers' },
      ]
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero ------------------------------------------------------- */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]"
          />
          <div className="container-page grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-12 lg:py-20">
            <motion.div
              className="lg:col-span-6"
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge variant="info" className="mb-5 px-3 py-1.5">
                <ShieldCheck aria-hidden="true" />
                Admin-verified repair marketplace
              </Badge>

              <h1 className="text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
                Expert Repair Services, Right at Your Doorstep.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Book vetted specialists for smartphones, laptops, air conditioners, appliances and
                home electrical systems — with transparent base pricing and secure payment only
                after the repair is done.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <Link to="/services">
                    <Search aria-hidden="true" />
                    Find a Technician
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/sign-up">
                    <Wrench aria-hidden="true" />
                    Become a Technician
                  </Link>
                </Button>
              </div>

              <ul className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { icon: BadgeCheck, text: 'Manually approved listings' },
                  { icon: Wallet, text: 'Pay after completion' },
                  { icon: Activity, text: 'Timestamped job tracking' },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <item.icon className="size-4" aria-hidden="true" />
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              className="lg:col-span-6"
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative">
                <div className="overflow-hidden rounded-2xl border bg-muted shadow-[0_30px_70px_-40px_rgba(15,23,42,0.55)]">
                  <SafeImage
                    src={HERO_WORKSHOP_IMAGE}
                    alt="FixMate certified technician repairing a laptop and smartphone at a precision workbench"
                    fallbackLabel="FixMate Repair Studio"
                    className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
                  />
                </div>

                <div className="absolute -bottom-5 left-4 right-4 rounded-xl border bg-card/95 p-4 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] backdrop-blur sm:left-6 sm:right-auto sm:w-72">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                      <CheckCircleIcon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">Repair marked complete</p>
                      <p className="truncate text-xs text-muted-foreground">
                        Payment unlocked for the customer
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. Service Search Bar ---------------------------------------- */}
        <section className="container-page pb-4">
          <Reveal className="rounded-2xl border bg-card p-6 shadow-[0_20px_50px_-38px_rgba(15,23,42,0.6)] sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-5">
                <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                  Find the right repair in seconds
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Search approved services by device, fault, or category.
                </p>
              </div>

              <form onSubmit={handleHeroSearch} className="lg:col-span-7">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search OLED screen, split AC, washing machine..."
                      aria-label="Search repair services"
                      className="h-12 pl-10"
                    />
                  </div>
                  <Button type="submit" size="lg" className="sm:w-auto">
                    Search Services
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(['Smartphone', 'AC', 'Laptop & PC', 'Refrigerator'] as ServiceCategory[]).map(
                    (cat) => (
                      <Link
                        key={cat}
                        to={`/services?category=${encodeURIComponent(cat)}`}
                        className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                      >
                        {cat}
                      </Link>
                    )
                  )}
                </div>
              </form>
            </div>
          </Reveal>
        </section>

        {/* 3. Popular Repair Categories --------------------------------- */}
        <section className="container-page py-14">
          <Reveal className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Popular Repair Categories
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pick a device category to see verified specialists near you.
              </p>
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              View all categories
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </Reveal>

          <motion.div
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7"
            initial={reduce ? false : 'hidden'}
            whileInView={reduce ? undefined : 'visible'}
            viewport={{ once: true, amount: 0.15 }}
            variants={reduce ? undefined : stagger}
          >
            {SERVICE_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const count = stats?.categoryCounts?.[category] ?? 0;
              return (
                <motion.div key={category} variants={reduce ? undefined : fadeUp}>
                  <Link
                    to={`/services?category=${encodeURIComponent(category)}`}
                    className="group flex h-full flex-col justify-between rounded-xl border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_16px_36px_-26px_rgba(15,23,42,0.6)]"
                  >
                    <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="mt-5">
                      <h3 className="text-sm font-semibold leading-snug text-foreground">
                        {category}
                      </h3>
                      <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                        {count} {count === 1 ? 'service' : 'services'}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* 4. Featured Services ----------------------------------------- */}
        <section className="container-page pb-14">
          <Reveal className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Featured Repair Services
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Latest admin-approved services ready for booking.
              </p>
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Explore full catalog
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border bg-card">
                  <div className="aspect-[16/10] animate-pulse bg-muted" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-28 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                    <div className="h-9 w-full animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="rounded-xl border bg-card p-12 text-center">
              <Wrench className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm text-muted-foreground">
                No approved services available right now. Check back soon.
              </p>
              <Button variant="outline" className="mt-5" asChild>
                <Link to="/services">Browse the directory</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((svc) => (
                <ServiceCard key={svc._id} service={svc} />
              ))}
            </div>
          )}
        </section>

        {/* 5. How FixMate Works ----------------------------------------- */}
        <section className="border-y bg-card">
          <div className="container-page py-16">
            <Reveal className="max-w-2xl">
              <Badge variant="secondary" className="mb-4">
                The workflow
              </Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                How FixMate Works
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A clear, accountable path from diagnosis to verified payment.
              </p>
            </Reveal>

            <motion.ol
              className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.2 }}
              variants={reduce ? undefined : stagger}
            >
              {[
                {
                  icon: Search,
                  step: 'Find a service',
                  desc: 'Filter approved services by device category, visit mode and transparent base price.',
                },
                {
                  icon: ClipboardList,
                  step: 'Send a request',
                  desc: 'Describe the fault, pick a preferred date and submit directly to the technician.',
                },
                {
                  icon: Wrench,
                  step: 'Technician fixes it',
                  desc: 'Track live job progress from acceptance through active repair in your dashboard.',
                },
                {
                  icon: CreditCard,
                  step: 'Pay after completion',
                  desc: 'Pay the confirmed amount securely once the job is marked completed.',
                },
              ].map((item, idx) => (
                <motion.li key={item.step} variants={reduce ? undefined : fadeUp} className="relative">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Step {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-foreground">
                    {item.step}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </section>

        {/* 6. Why Choose FixMate ---------------------------------------- */}
        <section className="container-page py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-5">
              <Badge variant="secondary" className="mb-4">
                Why FixMate
              </Badge>
              <h2 className="text-balance font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Why homeowners and professionals choose FixMate
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Every listing goes through manual admin review, and technicians only receive
                payment after completing the repair to specification.
              </p>
              <Button className="mt-6" variant="outline" asChild>
                <Link to="/about">
                  Read our approach
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </Reveal>

            <motion.div
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7"
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.15 }}
              variants={reduce ? undefined : stagger}
            >
              {[
                {
                  icon: ShieldCheck,
                  title: 'Verified technicians',
                  desc: 'Every service and technician profile is reviewed before it appears in the public catalog.',
                },
                {
                  icon: DollarSign,
                  title: 'Transparent pricing',
                  desc: 'Clear upfront base rates, server-verified final billing and downloadable PDF invoices.',
                },
                {
                  icon: Lock,
                  title: 'Post-completion payment',
                  desc: 'Checkout stays locked until your technician marks the repair as completed.',
                },
                {
                  icon: Activity,
                  title: 'Trackable repair jobs',
                  desc: 'A full timestamped status timeline from request submission through completion.',
                },
              ].map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={reduce ? undefined : fadeUp}
                  className="rounded-xl border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-30px_rgba(15,23,42,0.6)]"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <feature.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 7. Professional Technician Section ---------------------------- */}
        <section className="border-y bg-card">
          <div className="container-page grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border bg-muted shadow-[0_24px_60px_-42px_rgba(15,23,42,0.6)]">
                <SafeImage
                  src={HERO_WORKSHOP_IMAGE}
                  alt="Professional repair technician at a FixMate workbench"
                  fallbackLabel="FixMate Technician"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={0.1}>
              <Badge variant="info" className="mb-4">
                <Users aria-hidden="true" />
                For technicians
              </Badge>
              <h2 className="text-balance font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Turn your repair skills into a steady pipeline of local jobs
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                List your services with your own pricing and coverage area, review incoming repair
                requests, and get paid as soon as each job is completed.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  'Set your own base price, duration and service area',
                  'Accept, reject or start jobs on your own schedule',
                  'Complete a job to unlock customer payment immediately',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-foreground">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <Link to="/sign-up">
                    Become a Technician
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link to="/about">How approval works</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8. Customer Testimonials (real reviews only) ------------------ */}
        {stats && stats.testimonials.length > 0 && (
          <section className="container-page py-16">
            <Reveal className="mb-8">
              <Badge variant="secondary" className="mb-4">
                <MessageSquareQuote aria-hidden="true" />
                Verified reviews
              </Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                What customers say after a completed repair
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Every review below comes from a paid, completed booking on FixMate.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {stats.testimonials.map((t, i) => (
                <Reveal key={t._id} delay={i * 0.05}>
                  <figure className="flex h-full flex-col rounded-xl border bg-card p-6">
                    <div className="flex items-center gap-1 text-warning" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="size-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                      “{t.comment}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">{t.customerName}</span>
                      <span className="truncate text-right">
                        {t.category} · Fixed by {t.technicianName}
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* 9. Statistics (live database counts only) -------------------- */}
        <section className="border-y bg-primary text-primary-foreground">
          <div className="container-page py-16">
            <Reveal className="max-w-2xl">
              <h2 className="text-balance font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Live numbers from the FixMate platform
              </h2>
              <p className="mt-2 text-sm text-primary-foreground/75">
                These counts are read directly from the platform database — nothing here is
                estimated.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
              {statItems.length > 0
                ? statItems.map((stat) => (
                    <Reveal key={stat.label}>
                      <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-sm text-primary-foreground/75">{stat.label}</p>
                    </Reveal>
                  ))
                : Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                      <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                        {loading ? '—' : '0'}
                      </p>
                      <p className="mt-2 h-4 w-32 animate-pulse rounded bg-primary-foreground/20" />
                    </div>
                  ))}
            </div>
          </div>
        </section>

        {/* 10. FAQ ------------------------------------------------------ */}
        <section className="container-page py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <Badge variant="secondary" className="mb-4">
                FAQ
              </Badge>
              <h2 className="text-balance font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Questions before you book
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Everything about pricing, payment and technician verification — answered plainly.
              </p>
              <Button variant="outline" className="mt-6" asChild>
                <Link to="/services">Browse services</Link>
              </Button>
            </Reveal>

            <Reveal className="lg:col-span-8" delay={0.1}>
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq, i) => (
                  <AccordionItem key={faq.q} value={`faq-${i}`}>
                    <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline sm:text-base">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>

        {/* 11. Final CTA ------------------------------------------------ */}
        <section className="container-page pb-20">
          <Reveal className="relative overflow-hidden rounded-2xl bg-primary p-8 text-primary-foreground sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="text-balance font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to schedule your repair?
                </h2>
                <p className="mt-2 text-sm text-primary-foreground/80">
                  Compare approved specialists in seconds, or create an account to list your own
                  repair services.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Button size="lg" variant="secondary" asChild>
                  <Link to="/services">
                    Find a Technician
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  asChild
                >
                  <Link to="/sign-up">Become a Technician</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function CheckCircleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}
