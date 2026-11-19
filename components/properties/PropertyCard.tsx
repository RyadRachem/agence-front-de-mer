'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, Maximize, BedDouble, Star } from 'lucide-react';
import { TransactionBadge } from '@/components/ui/StatusBadge';
import { formatPrice } from '@/lib/format';
import type { PropertyWithCover } from '@/lib/db/queries';

interface PropertyCardProps {
  property: PropertyWithCover;
  index?: number;
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const coverUrl = property.coverImage?.imageUrl ?? '/images/placeholder.svg';
  const isUnavailable = property.status !== 'disponible';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link
        href={`/biens/${property.slug}`}
        className="group block overflow-hidden rounded-xl bg-white shadow-md transition-shadow duration-300 hover:shadow-xl dark:bg-marine"
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={coverUrl}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-marine/60 via-transparent to-transparent" />

          {/* Top badges */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <TransactionBadge type={property.transactionType} />
            {property.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-or/90 px-2.5 py-0.5 text-xs font-semibold text-white">
                <Star className="h-3 w-3" />
                Vedette
              </span>
            )}
          </div>

          {/* Status ribbon */}
          {isUnavailable && (
            <div className="absolute right-0 top-4 bg-red-600/90 px-4 py-1 text-xs font-bold uppercase text-white shadow-md">
              {property.status === 'vendu' ? 'Vendu' : 'Loué'}
            </div>
          )}

          {/* Price */}
          <div className="absolute bottom-3 left-3">
            <span className="font-heading text-lg font-bold text-white drop-shadow-md">
              {formatPrice(property.price, property.pricePeriod)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="line-clamp-1 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
            {property.title}
          </h3>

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
      </Link>
    </motion.article>
  );
}
