import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Smartphone,
  Laptop,
  Wind,
  Refrigerator,
  Tv,
  Waves,
  Zap,
  ShieldCheck,
  DollarSign,
  Lock,
  Activity,
  Star,
} from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { apiFetch } from '../lib/api.ts';
import {
  HERO_WORKSHOP_IMAGE,
  SERVICE_CATEGORIES,
  Service,
  ServiceCategory,
} from '../types/index.ts';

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

const CATEGORY_ICONS: Record<ServiceCategory, typeof Smartphone> = {
  Smartphone,
  'Laptop & PC': Laptop,
  AC: Wind,
  Refrigerator,
  TV: Tv,
  'Washing Machine': Waves,
  Electrical: Zap,
};

export function HomePage() {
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 tracking-wide mb-3">
                  Verified Repair Marketplace
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
                  Broken Device? Get It Fixed by Verified Technicians.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Book vetted specialists for smartphones, laptops, air conditioners, appliances, and home electrical systems. Pay securely only after your repair is completed.
                </p>

                <form
                  onSubmit={handleHeroSearch}
                  className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search OLED screen, split AC, washing machine..."
                      aria-label="Search repair services"
                      className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                  >
                    Find Repair
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span>Browse All Services</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    to="/sign-up"
                    className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Join as a Technician
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[260px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                  <SafeImage
                    src={HERO_WORKSHOP_IMAGE}
                    alt="FixMate certified technician repairing a laptop and smartphone at a precision workbench"
                    fallbackLabel="FixMate Repair Studio"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 2. Live Platform Statistics Strip (Real Database Counts) */}
            <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  {stats ? stats.approvedServicesCount : '—'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Approved Repair Services
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  {stats ? stats.verifiedTechniciansCount : '—'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Active Verified Technicians
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  {stats ? stats.completedRepairsCount : '—'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Completed Repairs Logged
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                  {SERVICE_CATEGORIES.length}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Core Device Categories
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Popular Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                Popular Categories
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Select a category to filter verified technicians near you.
              </p>
            </div>
            <Link
              to="/services"
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              View all categories
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {SERVICE_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const count = stats?.categoryCounts?.[category] ?? 0;
              return (
                <Link
                  key={category}
                  to={`/services?category=${encodeURIComponent(category)}`}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-4 flex flex-col justify-between transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {category}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-1">
                      {count} {count === 1 ? 'service' : 'services'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Featured Services (Latest 6 Approved & Available) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                Featured Repair Services
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Latest admin-approved services ready for immediate booking.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              <span>Explore full catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No approved services available right now. Check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((svc) => (
                <ServiceCard key={svc._id} service={svc} />
              ))}
            </div>
          )}
        </section>

        {/* 5. How FixMate Works */}
        <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                How FixMate Works
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                A clear, accountable workflow from diagnosis to verified payment.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  step: '01. Find a Service',
                  desc: 'Filter approved services by device category, visit mode, and transparent base price.',
                },
                {
                  step: '02. Send a Request',
                  desc: 'Describe the fault, choose your preferred date, and submit directly to the technician.',
                },
                {
                  step: '03. Technician Fixes It',
                  desc: 'Track live job progress from acceptance through active repair in your dashboard.',
                },
                {
                  step: '04. Pay After Completion',
                  desc: 'Pay the final confirmed amount securely via Stripe only once the job is marked completed.',
                },
              ].map((item) => (
                <div key={item.step} className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                    {item.step}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Why Choose FixMate */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white [text-wrap:balance]">
                Why Homeowners and Professionals Choose FixMate
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Every service listing goes through manual admin review, and technicians only receive payment after completing the repair to specification.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Verified Technicians',
                  desc: 'Every service and technician profile is reviewed before appearing in the public catalog.',
                },
                {
                  icon: DollarSign,
                  title: 'Transparent Pricing',
                  desc: 'Clear upfront base rates and server-verified final billing with downloadable PDF invoices.',
                },
                {
                  icon: Lock,
                  title: 'Post-Completion Payments',
                  desc: 'Stripe Checkout is unlocked only after your technician completes the repair.',
                },
                {
                  icon: Activity,
                  title: 'Trackable Repair Jobs',
                  desc: 'Full timestamped status timeline from request submission through completion.',
                },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
                  >
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" />
                    <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Customer Testimonials (From Real Completed Booking Reviews) */}
        {stats && stats.testimonials.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-6">
              Verified Customer Reviews
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stats.testimonials.map((t) => (
                <blockquote
                  key={t._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
                >
                  <div className="flex items-center gap-1 text-amber-500 mb-3">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    "{t.comment}"
                  </p>
                  <footer className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {t.customerName}
                    </span>
                    <span>
                      {t.category} · Fixed by {t.technicianName}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* 8. Final CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="bg-slate-900 dark:bg-blue-950/60 border border-slate-800 rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Ready to schedule your repair?
              </h2>
              <p className="mt-2 text-sm text-slate-300 max-w-xl">
                Compare approved specialists in seconds or create a technician account to list your repair services.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/services"
                className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium whitespace-nowrap transition-colors"
              >
                Browse Services
              </Link>
              <Link
                to="/sign-up"
                className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium whitespace-nowrap transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
