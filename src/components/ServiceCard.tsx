import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { Service } from '../types/index.ts';
import { SafeImage } from './SafeImage.tsx';
import { Badge } from './ui/badge.tsx';

/**
 * Public service card. Only ever renders approved + available services —
 * the catalog API filters server-side, and we re-check defensively here.
 */
export function ServiceCard({ service }: { service: Service }) {
  if (service.approvalStatus !== 'approved' || !service.isAvailable) {
    return null;
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.45)]">
      <Link
        to={`/services/${service._id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-muted"
        tabIndex={-1}
        aria-hidden="true"
      >
        <SafeImage
          src={service.image}
          alt={service.title}
          fallbackLabel={service.category}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3">
          <Badge variant="info" className="shadow-sm backdrop-blur">
            {service.category}
          </Badge>
        </span>
        <span className="absolute right-3 top-3">
          <Badge
            variant="success"
            className="bg-card text-success shadow-sm backdrop-blur"
          >
            <ShieldCheck aria-hidden="true" />
            Available
          </Badge>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {service.estimatedDuration}
          </span>
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{service.serviceArea}</span>
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 font-display text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
          <Link to={`/services/${service._id}`}>{service.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {service.description}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[10px] font-semibold uppercase text-accent-foreground">
            {service.technicianName.slice(0, 1)}
          </span>
          <span className="truncate">By {service.technicianName}</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t pt-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Base price</p>
            <p className="font-display text-lg font-bold tabular-nums text-foreground">
              ${service.basePrice.toFixed(2)}
            </p>
          </div>

          <Link
            to={`/services/${service._id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2"
          >
            View Details
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
