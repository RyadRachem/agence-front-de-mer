'use client';

import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { PropertySearchForm } from '@/components/properties/PropertySearchForm';

export function HeroSection() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-marine/70 via-marine/50 to-marine/80" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-heading text-4xl font-bold text-white drop-shadow-lg sm:text-5xl md:text-6xl"
        >
          {siteConfig.slogan}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto mt-4 max-w-2xl text-lg text-white/80"
        >
          {siteConfig.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10"
        >
          <PropertySearchForm />
        </motion.div>

        <motion.button
          type="button"
          onClick={() =>
            document
              .getElementById('latest-properties')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="mx-auto mt-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/10 text-white shadow-sm backdrop-blur-sm md:hidden"
          aria-label="Voir les derniers biens"
        >
          <ArrowDown className="h-5 w-5" />
        </motion.button>
      </div>
    </section>
  );
}
