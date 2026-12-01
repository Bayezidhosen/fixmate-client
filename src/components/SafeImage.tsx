import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-muted via-card to-accent/40 p-4 text-center',
          className
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/10">
          <Wrench className="size-5 text-primary opacity-80" aria-hidden="true" />
        </span>
        {fallbackLabel && (
          <span className="mt-2 line-clamp-2 max-w-[160px] text-xs font-medium text-muted-foreground">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
