'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CdnImage as Image } from '@/components/ui/CdnImage';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { PropertyImage } from '@/lib/db/schema';

interface PropertyGalleryProps {
  images: PropertyImage[];
  title: string;
}

/** Horizontal swipe handling shared by the main photo and the viewer. */
function useSwipe(onNext: () => void, onPrev: () => void) {
  const start = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (start.current === null) return;
      const diff = start.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) (diff > 0 ? onNext : onPrev)();
      start.current = null;
    },
  };
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const sorted = [...images].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });
  const count = sorted.length;

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);
  const goNext = useCallback(() => setCurrentIndex((prev) => (prev + 1) % count), [count]);
  const goPrev = useCallback(() => setCurrentIndex((prev) => (prev - 1 + count) % count), [count]);
  const swipe = useSwipe(goNext, goPrev);

  // Keyboard navigation + lock page scroll while the viewer is open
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

  if (count === 0) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-sable/40 dark:bg-marine/50">
        <p className="text-marine/40 dark:text-blanc-casse/40">Aucune photo</p>
      </div>
    );
  }

  const viewAllButton = (
    <button
      type="button"
      onClick={() => openLightbox(currentIndex)}
      className="absolute bottom-3 right-3 z-10 inline-flex h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold text-marine shadow-md transition-colors hover:bg-white"
    >
      <Images className="h-4 w-4" />
      <span className="md:hidden">
        {currentIndex + 1}/{count}
      </span>
      <span className="hidden md:inline">Voir les {count} photos</span>
    </button>
  );

  return (
    <>
      {/* Phones: one swipeable photo + thumbnails */}
      <div className="md:hidden">
        <div className="relative -mx-4 aspect-[4/3] overflow-hidden bg-sable/40 dark:bg-nuit sm:mx-0 sm:rounded-2xl" {...swipe}>
          <button
            type="button"
            onClick={() => openLightbox(currentIndex)}
            className="absolute inset-0"
            aria-label={`Agrandir la photo ${currentIndex + 1} de ${title}`}
          >
            <Image
              src={sorted[currentIndex].imageUrl}
              alt={`${title} — photo ${currentIndex + 1} sur ${count}`}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          </button>
          {count > 1 && viewAllButton}
        </div>

        {count > 1 && (
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
            {sorted.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg transition-opacity ${
                  idx === currentIndex ? 'ring-2 ring-ocean ring-offset-1 dark:ring-white dark:ring-offset-nuit' : 'opacity-60'
                }`}
                aria-label={`Afficher la photo ${idx + 1}`}
                aria-current={idx === currentIndex}
              >
                <Image src={img.imageUrl} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tablets and desktop: main photo + two thumbnails */}
      <div className="hidden h-[460px] gap-2 md:grid md:grid-cols-4 md:grid-rows-2 lg:h-[520px]">
        <div className="relative col-span-3 row-span-2 overflow-hidden rounded-2xl">
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="group absolute inset-0"
            aria-label={`Voir la photo 1 de ${title}`}
          >
            <Image
              src={sorted[0].imageUrl}
              alt={`${title} — photo principale`}
              fill
              sizes="75vw"
              className="object-cover"
              priority
            />
          </button>
          {count > 1 && viewAllButton}
        </div>

        {[1, 2].map((idx) =>
          sorted[idx] ? (
            <button
              key={sorted[idx].id}
              type="button"
              onClick={() => openLightbox(idx)}
              className="group relative overflow-hidden rounded-2xl"
              aria-label={`Voir la photo ${idx + 1} de ${title}`}
            >
              <Image
                src={sorted[idx].imageUrl}
                alt={`${title} — photo ${idx + 1}`}
                fill
                sizes="25vw"
                className="object-cover"
              />
              {idx === 2 && count > 3 && (
                <span className="absolute inset-0 flex items-center justify-center bg-marine/55 font-heading text-lg font-semibold text-white">
                  +{count - 3} photos
                </span>
              )}
            </button>
          ) : (
            <div key={idx} className="rounded-2xl bg-sable/40 dark:bg-marine/40" />
          )
        )}
      </div>

      {/* Full-screen viewer, rendered at the end of <body> so it sits above the header */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[1000] flex flex-col bg-black"
                role="dialog"
                aria-modal="true"
                aria-label="Galerie photo"
              >
                {/* Top bar */}
                <div className="flex shrink-0 items-center justify-between px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white">
                    {currentIndex + 1} / {count}
                  </span>
                  <button
                    type="button"
                    onClick={closeLightbox}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                    aria-label="Fermer la galerie"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Photo */}
                <div className="relative min-h-0 flex-1" {...swipe}>
                  <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={sorted[currentIndex].imageUrl}
                      alt={`${title} — photo ${currentIndex + 1} sur ${count}`}
                      fill
                      sizes="100vw"
                      className="object-contain"
                      priority
                    />
                  </motion.div>

                  {count > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 sm:flex md:left-4"
                        aria-label="Photo précédente"
                      >
                        <ChevronLeft className="h-7 w-7" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 sm:flex md:right-4"
                        aria-label="Photo suivante"
                      >
                        <ChevronRight className="h-7 w-7" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {count > 1 && (
                  <div className="no-scrollbar flex shrink-0 justify-start gap-2 overflow-x-auto px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:justify-center">
                    {sorted.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition-opacity ${
                          idx === currentIndex ? 'ring-2 ring-white' : 'opacity-50 hover:opacity-80'
                        }`}
                        aria-label={`Aller à la photo ${idx + 1}`}
                      >
                        <Image src={img.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
