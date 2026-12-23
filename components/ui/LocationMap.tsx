import { ExternalLink } from 'lucide-react';

interface LocationMapProps {
  /** Place to show, e.g. "Azeffoun, Tizi Ouzou, Algérie" */
  query: string;
  title: string;
  zoom?: number;
  className?: string;
}

/** Google Maps embed (no API key needed), loaded only when scrolled to. */
export function LocationMap({ query, title, zoom = 13, className = '' }: LocationMapProps) {
  const q = encodeURIComponent(query);

  return (
    <div className={`overflow-hidden rounded-2xl ring-1 ring-sable/70 dark:ring-white/10 ${className}`}>
      <iframe
        title={title}
        src={`https://maps.google.com/maps?q=${q}&z=${zoom}&output=embed`}
        className="block h-64 w-full border-0 sm:h-80"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-11 items-center justify-center gap-2 bg-white px-4 text-sm font-semibold text-ocean hover:bg-sable/30 dark:bg-marine dark:text-white"
      >
        Ouvrir dans Google Maps
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
