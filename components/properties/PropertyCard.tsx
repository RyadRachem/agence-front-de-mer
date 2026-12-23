'use client';

import Link from 'next/link';
import { CdnImage as Image } from '@/components/ui/CdnImage';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Maximize, BedDouble, Home, Camera, Star } from 'lucide-react';
import { TransactionBadge } from '@/components/ui/StatusBadge';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { formatPrice } from '@/lib/format';
import type { PropertyWithCover } from '@/lib/db/queries';

interface PropertyCardProps {
  property: PropertyWithCover;
  index?: number;
  /** Load the first photo right away (for cards visible without scrolling) */
  priority?: boolean;
}

export function PropertyCard({ property, index = 0, priority = false }: PropertyCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  // Once someone shows interest in the card, load the next photo in advance
  const [warm, setWarm] = useState(false);
  const images = [...(property.images ?? [])].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });
  const gallery = images.length > 0
    ? images
    : [{ id: 'placeholder', imageUrl: property.coverImage?.imageUrl ?? '/images/placeholder.svg' }];
  const activeImage = gallery[currentIndex] ?? gallery[0];
  const nextImage = gallery.length > 1 ? gallery[(currentIndex + 1) % gallery.length] : null;
  const isUnavailable = property.status !== 'disponible';
  const href = `/biens/${property.slug}`;
  const bedrooms = property.bedrooms ?? 0;

  const showImage = (nextIndex: number) => {
    setCurrentIndex((nextIndex + gallery.length) % gallery.length);
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStart === null) return;
    const distance = touchStart - event.changedTouches[0].clientX;
    if (Math.abs(distance) > 40 && gallery.length > 1) {
      showImage(currentIndex + (distance > 0 ? 1 : -1));
    }
    setTouchStart(null);
  };

  return (
    <AnimatedSection delay={(index % 3) * 0.08} className="h-full">
      <article className="group/card flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sable/70 transition-shadow duration-300 hover:shadow-xl dark:bg-marine dark:ring-white/10">
        {/* Photo */}
        <div
          className="relative aspect-[4/3] overflow-hidden bg-sable/40 dark:bg-nuit"
          onPointerEnter={() => setWarm(true)}
          onTouchStart={(event) => {
            setWarm(true);
            setTouchStart(event.touches[0].clientX);
          }}
          onTouchEnd={handleTouchEnd}
        >
          <Link href={href} className="absolute inset-0" aria-label={`Voir le bien : ${property.title}`}>
            <Image
              src={activeImage.imageUrl}
              alt={`${property.title} — photo ${currentIndex + 1} sur ${gallery.length}`}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          </Link>
          {warm && nextImage && (
            <Image
              src={nextImage.imageUrl}
              alt=""
              aria-hidden="true"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="pointer-events-none invisible object-cover"
            />
          )}

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
            <TransactionBadge type={property.transactionType} />
            {property.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-soleil px-2.5 py-0.5 text-xs font-semibold text-marine">
                <Star className="h-3 w-3 fill-current" />
                Coup de cœur
              </span>
            )}
          </div>

          {isUnavailable && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-marine/85 py-1.5 text-center text-xs font-bold uppercase tracking-wider text-white">
              {property.status === 'vendu' ? 'Vendu' : 'Loué'}
            </div>
          )}

          {gallery.length > 1 && (
            <>
              {/* Arrows: desktop only, on hover. Phones swipe. */}
              <button
                type="button"
                onClick={() => showImage(currentIndex - 1)}
                className="absolute left-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-marine opacity-0 shadow-md transition-opacity hover:bg-white focus-visible:opacity-100 group-hover/card:opacity-100 md:flex"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => showImage(currentIndex + 1)}
                className="absolute right-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-marine opacity-0 shadow-md transition-opacity hover:bg-white focus-visible:opacity-100 group-hover/card:opacity-100 md:flex"
                aria-label="Photo suivante"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div
                className={`pointer-events-none absolute right-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm ${
                  isUnavailable ? 'bottom-10' : 'bottom-3'
                }`}
                aria-live="polite"
              >
                <Camera className="h-3.5 w-3.5" />
                {currentIndex + 1}/{gallery.length}
              </div>
            </>
          )}
        </div>

        {/* Content — the whole block is a link */}
        <Link href={href} className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-heading text-2xl font-bold lining-nums text-marine dark:text-blanc-casse">
              {formatPrice(property.price, property.pricePeriod)}
            </span>
            {property.priceNegotiable && (
              <span className="rounded-full bg-soleil/15 px-2 py-0.5 text-xs font-semibold text-soleil-fonce dark:text-soleil">
                Négociable
              </span>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-2 font-semibold leading-snug text-marine/90 transition-colors group-hover/card:text-ocean dark:text-blanc-casse/90 dark:group-hover/card:text-white">
            {property.title}
          </h3>

          <p className="mt-1.5 flex items-center gap-1 text-sm text-marine/60 dark:text-blanc-casse/60">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">
              {property.commune}, {property.wilaya}
            </span>
          </p>

          <div className="mt-auto" />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sable/60 pt-3 text-sm text-marine/70 dark:border-white/10 dark:text-blanc-casse/70">
            <span className="inline-flex items-center gap-1.5">
              <Maximize className="h-4 w-4" />
              {property.surfaceSqm} m²
            </span>
            {property.rooms && (
              <span className="inline-flex items-center gap-1.5">
                <Home className="h-4 w-4" />
                {property.rooms}
              </span>
            )}
            {bedrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" />
                {bedrooms} ch.
              </span>
            )}
          </div>
        </Link>
      </article>
    </AnimatedSection>
  );
}
