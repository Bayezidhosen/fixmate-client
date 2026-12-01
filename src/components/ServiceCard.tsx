import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Service } from '../types/index.ts';
import { SafeImage } from './SafeImage.tsx';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors hover:border-blue-300 dark:hover:border-blue-700">
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <SafeImage
          src={service.image}
          alt={service.title}
          fallbackLabel={service.category}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex-1 p-5 flex flex-col">
        {/* Zero-pill unboxed metadata */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="text-blue-600 dark:text-blue-400">{service.category}</span>
          <span aria-hidden="true">·</span>
          <span>{service.serviceMode}</span>
        </div>

        <h3 className="mt-2 text-base font-display font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
          {service.title}
        </h3>

        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {service.description}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
              By {service.technicianName}
            </p>
            <p className="text-base font-display font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              ${service.basePrice.toFixed(2)}
            </p>
          </div>

          <Link
            to={`/services/${service._id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
