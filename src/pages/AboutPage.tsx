import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Route,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Reveal, stagger, fadeUp } from '../components/Reveal.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';
import { HERO_WORKSHOP_IMAGE } from '../types/index.ts';
import { motion, useReducedMotion } from 'motion/react';

const PILLARS: Array<{ icon: LucideIcon; title: string; desc: string }> = [
  {
    icon: ShieldCheck,
    title: 'Admin-reviewed services',
    desc: 'Every technician listing and edit goes through administrative approval before customers can book it.',
  },
  {
    icon: Route,
    title: 'Clear job pipeline',
    desc: 'Bookings move through explicit stages — requested, accepted, in-progress and completed — with a full audit history.',
  },
  {
    icon: CreditCard,
    title: 'Server-verified payments',
    desc: 'Stripe Checkout sessions validate ownership, completion status and the server-stored final amount.',
  },
];

const GUARANTEES = [
  'Zero upfront charges prior to completed work',
  'Read-only technician & customer identity verification',
  'PDF payment invoices generated for every paid repair',
  'Dedicated role dashboards for customers, technicians, and admins',
];

export function AboutPage() {
  const reduce = useReducedMotion();
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="container-page py-14 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <Badge variant="info" className="mb-4">
                About FixMate
              </Badge>
              <h1 className="text-balance font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
                Built for accountable electronics &amp; appliance repair
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                FixMate connects households and teams with specialist technicians across seven core
                hardware domains. Every listing is manually approved before appearing publicly, and
                customers never pay until the repair is marked completed.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link to="/services">
                    Explore services
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/sign-up">Create account</Link>
                </Button>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={0.1}>
              <div className="overflow-hidden rounded-2xl border bg-muted shadow-[0_28px_70px_-45px_rgba(15,23,42,0.6)]">
                <SafeImage
                  src={HERO_WORKSHOP_IMAGE}
                  alt="FixMate repair specialists at a diagnostic bench"
                  fallbackLabel="FixMate Repair Studio"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Pillars */}
        <section className="border-y bg-card">
          <div className="container-page py-14">
            <motion.div
              className="grid grid-cols-1 gap-6 md:grid-cols-3"
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.2 }}
              variants={reduce ? undefined : stagger}
            >
              {PILLARS.map((card) => (
                <motion.div key={card.title} variants={reduce ? undefined : fadeUp}>
                  <Card className="h-full transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
                    <CardContent className="p-6">
                      <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <card.icon className="size-5" aria-hidden="true" />
                      </span>
                      <h2 className="mt-4 font-display text-base font-semibold text-foreground">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {card.desc}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Guarantees */}
        <section className="container-page py-14">
          <Reveal className="rounded-2xl border bg-card p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-success/10 text-success">
                <Wrench className="size-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                Our quality guarantees
              </h2>
            </div>

            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GUARANTEES.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg bg-muted px-4 py-3 text-sm text-foreground"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
