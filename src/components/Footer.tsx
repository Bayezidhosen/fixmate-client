import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone, Wrench } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../types/index.ts';
import { Separator } from './ui/separator.tsx';

const COMPANY_LINKS: Array<{ to: string; label: string }> = [
  { to: '/about', label: 'About FixMate' },
  { to: '/services', label: 'Browse Services' },
  { to: '/sign-up', label: 'Become a Technician' },
  { to: '/sign-in', label: 'Sign In' },
];

const SUPPORT_LINKS: Array<{ to: string; label: string }> = [
  { to: '/services', label: 'Service Directory' },
  { to: '/dashboard/customer/bookings', label: 'Track a Repair' },
  { to: '/dashboard/customer/payments', label: 'Payment History' },
  { to: '/dashboard/profile', label: 'Account Settings' },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Wrench className="size-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
                Fix<span className="text-primary">Mate</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Smart device and home appliance repairs by vetted specialists, with transparent
              pricing and payment released only after the job is completed.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <a href="mailto:support@fixmate.io" className="transition-colors hover:text-foreground">
                  support@fixmate.io
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Servicing Greater Metro Area</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Repair Categories
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/services?category=${encodeURIComponent(category)}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} FixMate. All rights reserved.
          </p>
          <Link
            to="/sign-up"
            className="group inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Ready to fix something?
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
