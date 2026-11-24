'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Maximize, BedDouble, Star } from 'lucide-react';
import { TransactionBadge } from '@/components/ui/StatusBadge';
import { formatPrice } from '@/lib/format';
import type { PropertyWithCover } from '@/lib/db/queries';

interface PropertyCardProps {
  property: PropertyWithCover;
  index?: number;
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const images = [...(property.images ?? [])].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });
  const gallery = images.length > 0
    ? images
    : [{ id: 'placeholder', imageUrl: property.coverImage?.imageUrl ?? '/images/placeholder.svg' }];
  const activeImage = gallery[currentIndex] ?? gallery[0];
  const isUnavailable = property.status !== 'disponible';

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
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="overflow-hidden rounded-xl bg-white shadow-md transition-shadow duration-300 hover:shadow-xl dark:bg-marine">
        <div
          className="relative aspect-[4/3] overflow-hidden"
          onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
          onTouchEnd={handleTouchEnd}
        >
          <Link
            href={`/biens/${property.slug}`}
            className="group absolute inset-0"
            aria-label={`Voir le bien : ${property.title}`}
          >
            <Image
              src={activeImage.imageUrl}
              alt={`${property.title} — photo ${currentIndex + 1} sur ${gallery.length}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-marine/60 via-transparent to-transparent" />
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2">
            <TransactionBadge type={property.transactionType} />
            {property.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-or/90 px-2.5 py-0.5 text-xs font-semibold text-white">
                <Star className="h-3 w-3" />
                Vedette
              </span>
            )}
          </div>

          {isUnavailable && (
            <div className="pointer-events-none absolute right-0 top-4 z-10 bg-red-600/90 px-4 py-1 text-xs font-bold uppercase text-white shadow-md">
              {property.status === 'vendu' ? 'Vendu' : 'Loué'}
            </div>
          )}

          <div className="pointer-events-none absolute bottom-3 left-3 z-10">
            <span className="font-heading text-lg font-bold text-white drop-shadow-md">
              {formatPrice(property.price, property.pricePeriod)}
            </span>
          </div>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => showImage(currentIndex - 1)}
                className="absolute left-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => showImage(currentIndex + 1)}
                className="absolute right-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                aria-label="Photo suivante"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5">
                {gallery.map((image, imageIndex) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => showImage(imageIndex)}
                    aria-label={`Voir la photo ${imageIndex + 1}`}
                    aria-current={currentIndex === imageIndex}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      currentIndex === imageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <Link href={`/biens/${property.slug}`} className="group">
            <h3 className="line-clamp-1 font-heading text-lg font-semibold text-marine group-hover:text-ocean dark:text-blanc-casse">
              {property.title}
            </h3>
          </Link>

          <div className="mt-1 flex items-center gap-1 text-sm text-marine/60 dark:text-blanc-casse/60">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">
              {property.commune}, {property.wilaya}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-4 border-t border-sable/30 pt-3 text-sm text-marine/70 dark:border-marine/30 dark:text-blanc-casse/70">
            <div className="flex items-center gap-1">
              <Maximize className="h-4 w-4" />
              <span>{property.surfaceSqm} m²</span>
            </div>
            {property.rooms && (
              <div className="flex items-center gap-1">
                <BedDouble className="h-4 w-4" />
                <span>{property.rooms}</span>
              </div>
            )}
            {property.priceNegotiable && (
              <span className="ml-auto rounded-full border border-or/30 bg-or/10 px-2 py-0.5 text-xs font-medium text-or">
                Négociable
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
