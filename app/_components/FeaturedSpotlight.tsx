import { CdnImage as Image } from '@/components/ui/CdnImage';
import Link from 'next/link';
import { ArrowRight, MapPin, Maximize, Home, BedDouble, Star } from 'lucide-react';
import { TransactionBadge } from '@/components/ui/StatusBadge';
import { formatPrice } from '@/lib/format';
import type { PropertyWithCover } from '@/lib/db/queries';

/** A single featured property shown large, photo + details side by side. */
export function FeaturedSpotlight({ property }: { property: PropertyWithCover }) {
  const cover = property.coverImage?.imageUrl ?? property.images?.[0]?.imageUrl ?? '/images/placeholder.svg';
  const bedrooms = property.bedrooms ?? 0;

  return (
    <Link
      href={`/biens/${property.slug}`}
      className="group grid overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sable/70 transition-shadow hover:shadow-xl dark:bg-marine dark:ring-white/10 md:grid-cols-[1.15fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[270px]">
        <Image
          src={cover}
          alt={property.title}
          fill
          sizes="(max-width: 768px) 100vw, 60vw"
          className="object-cover"
        />
        <div className="absolute left-4 top-4 flex gap-1.5">
          <TransactionBadge type={property.transactionType} />
          <span className="inline-flex items-center gap-1 rounded-full bg-soleil px-2.5 py-0.5 text-xs font-semibold text-marine">
            <Star className="h-3 w-3 fill-current" />
            Coup de cœur
          </span>
        </div>
      </div>

      <div className="flex flex-col p-4 sm:p-6">
        <p className="flex items-center gap-1.5 text-sm font-medium text-marine/60 dark:text-blanc-casse/60">
          <MapPin className="h-4 w-4" />
          {property.commune}, {property.wilaya}
        </p>
        <h3 className="mt-1.5 font-heading text-xl font-bold leading-tight text-marine dark:text-blanc-casse sm:text-2xl">
          {property.title}
        </h3>
        {property.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-marine/70 dark:text-blanc-casse/70">
            {property.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5 text-xs text-marine/80 sm:text-sm dark:text-blanc-casse/80">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sable/50 px-2.5 py-1 dark:bg-nuit/60">
            <Maximize className="h-3.5 w-3.5" /> {property.surfaceSqm} m²
          </span>
          {property.rooms && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sable/50 px-2.5 py-1 dark:bg-nuit/60">
              <Home className="h-3.5 w-3.5" /> {property.rooms}
            </span>
          )}
          {bedrooms > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sable/50 px-2.5 py-1 dark:bg-nuit/60">
              <BedDouble className="h-3.5 w-3.5" /> {bedrooms} chambre{bedrooms > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-sable/60 pt-4 dark:border-white/10 md:mt-auto">
          <div>
            <p className="font-heading text-2xl font-bold lining-nums text-marine dark:text-blanc-casse">
              {formatPrice(property.price, property.pricePeriod)}
            </p>
          </div>
          <span className="press inline-flex h-10 items-center gap-2 rounded-full bg-ocean px-4 text-sm font-semibold text-white transition-colors group-hover:bg-azur">
            Voir le bien
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
