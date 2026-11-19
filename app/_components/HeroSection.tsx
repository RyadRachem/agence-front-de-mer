'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/constants';
import { getTiziOuzouCommunes } from '@/lib/data/tizi-ouzou-communes';

const communes = getTiziOuzouCommunes();

export function HeroSection() {
  const router = useRouter();
  const [transaction, setTransaction] = useState('');
  const [type, setType] = useState('');
  const [commune, setCommune] = useState('');
  const [prixMax, setPrixMax] = useState('');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (transaction) params.set('transaction', transaction);
    if (type) params.set('type', type);
    if (commune) params.set('commune', commune);
    if (prixMax) params.set('prix_max', prixMax);
    const qs = params.toString();
    router.push(qs ? `/biens?${qs}` : '/biens');
  };

  const selectClass =
    'h-12 w-full rounded-xl border border-white/40 bg-white px-4 text-sm text-marine shadow-sm transition-shadow placeholder:text-marine/50 focus:outline-none focus:ring-2 focus:ring-white/70 dark:border-marine/50 dark:bg-marine dark:text-blanc-casse';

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

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10 rounded-3xl border border-white/25 bg-marine/35 p-4 shadow-2xl backdrop-blur-md sm:p-6"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={transaction}
              onChange={(e) => setTransaction(e.target.value)}
              className={selectClass}
              aria-label="Type de transaction"
            >
              <option value="">Transaction</option>
              {TRANSACTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={selectClass}
              aria-label="Type de bien"
            >
              <option value="">Type de bien</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              className={selectClass}
              aria-label="Commune"
            >
              <option value="">Commune</option>
              {communes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Prix max (DZD)"
                value={prixMax}
                onChange={(e) => setPrixMax(e.target.value)}
                className={`${selectClass} flex-1`}
                aria-label="Prix maximum"
              />
              <button
                onClick={handleSearch}
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-ocean text-white shadow-md transition-colors hover:bg-azur"
                aria-label="Rechercher"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
