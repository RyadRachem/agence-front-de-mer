'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PropertyImage } from '@/lib/db/schema';

interface PropertyGalleryProps {
  images: PropertyImage[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const sorted = [...images].sort((a, b) => a.displayOrder - b.displayOrder);
  const mainImage = sorted[0];

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % sorted.length);
  }, [sorted.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + sorted.length) % sorted.length);
  }, [sorted.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, closeLightbox, goNext, goPrev]);

  // Touch swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
    setTouchStart(null);
  };

  if (sorted.length === 0) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-sable/30 dark:bg-marine/50">
        <p className="text-marine/40 dark:text-blanc-casse/40">Aucune photo</p>
      </div>
    );
  }

  return (
    <>
      {/* Main gallery grid */}
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2">
        {/* Main image */}
        <button
          onClick={() => openLightbox(0)}
          className="group relative col-span-full overflow-hidden rounded-xl md:col-span-3 md:row-span-2"
          aria-label={`Voir la photo 1 de ${title}`}
        >
          <div className="aspect-[16/10] md:aspect-auto md:h-full">
            <Image
              src={mainImage.imageUrl}
              alt={`${title} — photo principale`}
              fill
              sizes="(max-width: 768px) 100vw, 75vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority
            />
          </div>
        </button>

        {/* Thumbnails */}
        {sorted.slice(1, 3).map((img, idx) => (
          <button
            key={img.id}
            onClick={() => openLightbox(idx + 1)}
            className="group relative hidden overflow-hidden rounded-xl md:block"
            aria-label={`Voir la photo ${idx + 2} de ${title}`}
          >
            <div className="aspect-[4/3]">
              <Image
                src={img.imageUrl}
                alt={`${title} — photo ${idx + 2}`}
                fill
                sizes="25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            {/* "See all" overlay on last thumbnail */}
            {idx === 1 && sorted.length > 3 && (
              <div className="absolute inset-0 flex items-center justify-center bg-marine/50 text-white">
                <span className="font-heading text-lg font-semibold">
                  +{sorted.length - 3} photos
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Mobile: all thumbnails in a row */}
      {sorted.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-2 md:hidden">
          {sorted.map((img, idx) => (
            <button
              key={img.id}
              onClick={() => openLightbox(idx)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg ${
                idx === currentIndex
                  ? 'ring-2 ring-ocean dark:ring-azur'
                  : 'opacity-70'
              }`}
              aria-label={`Photo ${idx + 1}`}
            >
              <Image
                src={img.imageUrl}
                alt={`${title} — miniature ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
            role="dialog"
            aria-modal="true"
            aria-label="Galerie photo"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label="Fermer la galerie"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Counter */}
            <div className="absolute left-4 top-4 z-10 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
              {currentIndex + 1} / {sorted.length}
            </div>

            {/* Previous */}
            {sorted.length > 1 && (
              <button
                onClick={goPrev}
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 md:left-4"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {/* Image */}
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="relative mx-16 h-[80vh] w-full max-w-5xl"
            >
              <Image
                src={sorted[currentIndex].imageUrl}
                alt={`${title} — photo ${currentIndex + 1} sur ${sorted.length}`}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </motion.div>

            {/* Next */}
            {sorted.length > 1 && (
              <button
                onClick={goNext}
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 md:right-4"
                aria-label="Photo suivante"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {/* Thumbnail strip */}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 overflow-x-auto rounded-xl bg-black/50 p-2">
              {sorted.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition-all ${
                    idx === currentIndex
                      ? 'ring-2 ring-white'
                      : 'opacity-50 hover:opacity-80'
                  }`}
                  aria-label={`Aller à la photo ${idx + 1}`}
                >
                  <Image
                    src={img.imageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
