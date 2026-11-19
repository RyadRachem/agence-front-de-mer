'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { PROPERTY_TYPES, TRANSACTION_TYPES, ROOMS_OPTIONS } from '@/lib/constants';
import { getTiziOuzouCommunes } from '@/lib/data/tizi-ouzou-communes';

const TIZI_OUZOU_COMMUNES = getTiziOuzouCommunes();

export function PropertyFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const get = (key: string) => searchParams.get(key) ?? '';

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `/biens?${qs}` : '/biens');
      });
    },
    [router, searchParams]
  );

  const resetFilters = () => {
    startTransition(() => {
      router.push('/biens');
    });
    setDrawerOpen(false);
  };

  const hasFilters =
    get('type') ||
    get('transaction') ||
    get('commune') ||
    get('prix_min') ||
    get('prix_max') ||
    get('surface_min') ||
    get('surface_max') ||
    get('chambres') ||
    get('q');

  const selectClass =
    'h-10 w-full rounded-lg border border-sable/50 bg-blanc-casse/50 px-3 text-sm text-marine focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-marine/50 dark:bg-nuit/50 dark:text-blanc-casse dark:focus:border-azur dark:focus:ring-azur/20';
  const inputClass = selectClass;

  const filterContent = (
    <div className="space-y-5">
      {/* Keyword */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Rechercher
        </label>
        <input
          type="text"
          placeholder="Titre, référence…"
          defaultValue={get('q')}
          className={inputClass}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              updateFilters({ q: (e.target as HTMLInputElement).value });
            }
          }}
          onBlur={(e) => updateFilters({ q: e.target.value })}
        />
      </div>

      {/* Transaction type */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Transaction
        </label>
        <select
          value={get('transaction')}
          onChange={(e) => updateFilters({ transaction: e.target.value })}
          className={selectClass}
        >
          <option value="">Toutes</option>
          {TRANSACTION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Property type */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Type de bien
        </label>
        <select
          value={get('type')}
          onChange={(e) => updateFilters({ type: e.target.value })}
          className={selectClass}
        >
          <option value="">Tous</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Commune */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Commune
        </label>
        <select
          value={get('commune')}
          onChange={(e) => updateFilters({ commune: e.target.value })}
          className={selectClass}
        >
          <option value="">Toutes</option>
          {TIZI_OUZOU_COMMUNES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Price range */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Prix (DZD)
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={get('prix_min')}
            className={inputClass}
            onBlur={(e) => updateFilters({ prix_min: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={get('prix_max')}
            className={inputClass}
            onBlur={(e) => updateFilters({ prix_max: e.target.value })}
          />
        </div>
      </div>

      {/* Surface range */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Surface (m²)
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={get('surface_min')}
            className={inputClass}
            onBlur={(e) => updateFilters({ surface_min: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={get('surface_max')}
            className={inputClass}
            onBlur={(e) => updateFilters({ surface_max: e.target.value })}
          />
        </div>
      </div>

      {/* Rooms */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Chambres min.
        </label>
        <select
          value={get('chambres')}
          onChange={(e) => updateFilters({ chambres: e.target.value })}
          className={selectClass}
        >
          <option value="">Indifférent</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={String(n)}>
              {n}+
            </option>
          ))}
        </select>
      </div>

      {/* Include sold/rented */}
      <label className="flex items-center gap-2 text-sm text-marine/70 dark:text-blanc-casse/70">
        <input
          type="checkbox"
          checked={get('inclure_vendus') === '1'}
          onChange={(e) =>
            updateFilters({ inclure_vendus: e.target.checked ? '1' : '' })
          }
          className="h-4 w-4 rounded border-sable/50 text-ocean focus:ring-ocean dark:border-marine/50"
        />
        Inclure vendus / loués
      </label>

      {/* Sort */}
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60">
          Trier par
        </label>
        <select
          value={get('tri')}
          onChange={(e) => updateFilters({ tri: e.target.value })}
          className={selectClass}
        >
          <option value="">Plus récent</option>
          <option value="price_asc">Prix ↑</option>
          <option value="price_desc">Prix ↓</option>
          <option value="surface">Surface</option>
        </select>
      </div>

      {/* Reset */}
      {hasFilters && (
        <button
          onClick={resetFilters}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-sable/50 py-2 text-sm font-medium text-marine/70 transition-colors hover:bg-sable/30 dark:border-marine/50 dark:text-blanc-casse/70 dark:hover:bg-marine/30"
        >
          <RotateCcw className="h-4 w-4" />
          Réinitialiser
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden w-72 shrink-0 lg:block ${isPending ? 'opacity-60' : ''}`}
      >
        <div className="sticky top-24 rounded-xl border border-sable/50 bg-white p-5 shadow-sm dark:border-marine/50 dark:bg-marine">
          <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
            Filtres
          </h2>
          {filterContent}
        </div>
      </aside>

      {/* Mobile toggle button */}
      <button
        onClick={() => setDrawerOpen(true)}
        className="fixed bottom-4 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-ocean text-white shadow-lg transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90 lg:hidden"
        aria-label="Ouvrir les filtres"
      >
        <SlidersHorizontal className="h-5 w-5" />
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 right-0 z-50 w-80 overflow-y-auto bg-blanc-casse p-5 shadow-xl dark:bg-nuit lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
                  Filtres
                </h2>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-marine/60 hover:bg-sable/50 dark:text-blanc-casse/60 dark:hover:bg-marine/50"
                  aria-label="Fermer les filtres"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
