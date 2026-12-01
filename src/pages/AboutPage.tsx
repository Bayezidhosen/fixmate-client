import { Link } from 'react-router-dom';
import { ShieldCheck, Wrench, CreditCard, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { HERO_WORKSHOP_IMAGE } from '../types/index.ts';

export function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
              About FixMate
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white [text-wrap:balance]">
              Built for Accountable Electronics &amp; Appliance Repair
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              FixMate connects households and teams with specialist technicians across seven core hardware domains. Every listing is manually approved before appearing publicly, and customers never pay until the repair is marked completed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/services"
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                Explore Services
              </Link>
              <Link
                to="/sign-up"
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
              >
                Create Account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <SafeImage
                src={HERO_WORKSHOP_IMAGE}
                alt="FixMate repair specialists at diagnostic bench"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Admin-Reviewed Services',
              desc: 'Every technician listing and edit goes through administrative approval before customers can book it.',
            },
            {
              icon: Wrench,
              title: 'Clear Job Pipeline',
              desc: 'Bookings move through explicit stages: requested, accepted, in-progress, and completed with full audit history.',
            },
            {
              icon: CreditCard,
              title: 'Server-Verified Payments',
              desc: 'Stripe Checkout sessions validate ownership, completion status, and server-stored final amounts.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
              >
                <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" />
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-4">
            Our Quality Guarantees
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 dark:text-slate-300">
            {[
              'Zero upfront charges prior to completed work',
              'Read-only technician & customer identity verification',
              'PDF payment invoices generated for every paid repair',
              'Dedicated role dashboards for customers, technicians, and admins',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <Footer />
    </div>
  );
}
