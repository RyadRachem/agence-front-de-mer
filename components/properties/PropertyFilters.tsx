'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, Loader2 } from 'lucide-react';
import { PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/constants';
import { getCommunesByWilaya } from '@/lib/data/tizi-ouzou-communes';

const COMMUNES = getCommunesByWilaya('Tizi Ouzou');
const COASTAL = COMMUNES.filter((c) => c.isCoastal).map((c) => c.name);
const INLAND = COMMUNES.filter((c) => !c.isCoastal).map((c) => c.name);

/** URL parameters set by the filter panel (keyword, sorting and paging are separate). */
const FILTER_KEYS = [
  'transaction',
  'type',
  'commune',
  'prix_min',
  'prix_max',
  'surface_min',
  'surface_max',
  'chambres',
  'inclure_vendus',
] as const;

function useFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const get = (key: string) => searchParams.get(key) ?? '';

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      Object.entries(updates).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });
      if (params.toString() === searchParams.toString()) return;
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `/biens?${qs}` : '/biens', { scroll: false });
      });
    },
    [router, searchParams]
  );

  const resetFilters = () => {
    const params = new URLSearchParams();
    // keep the keyword search and the sort order
    for (const key of ['q', 'tri']) {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/biens?${qs}` : '/biens', { scroll: false });
    });
  };

  const activeCount = FILTER_KEYS.filter((key) => searchParams.get(key)).length;

  return { get, updateFilters, resetFilters, activeCount, isPending };
}

const labelClass =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-marine/60 dark:text-blanc-casse/60';
const fieldClass =
  'h-11 w-full rounded-xl border border-sable bg-white px-3 text-sm text-marine focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse dark:focus:border-azur dark:focus:ring-azur/20';

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${fieldClass} cursor-pointer appearance-none pr-9`}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-marine/50 dark:text-blanc-casse/50" />
      </span>
    </label>
  );
}

function FilterFields({ filters }: { filters: ReturnType<typeof useFilters> }) {
  const { get, updateFilters } = filters;

  // Typed fields keep their own state; each is re-created only when its own
  // URL value changes from elsewhere (e.g. "Réinitialiser"), never while
  // another field is being edited.
  const numberInput = (key: string, placeholder: string) => (
    <input
      key={`${key}-${get(key)}`}
      type="number"
      inputMode="numeric"
      min={0}
      placeholder={placeholder}
      aria-label={placeholder}
      defaultValue={get(key)}
      className={fieldClass}
      onBlur={(e) => updateFilters({ [key]: e.target.value })}
      onKeyDown={(e) => {
        if (e.key === 'Enter') updateFilters({ [key]: (e.target as HTMLInputElement).value });
      }}
    />
  );

  return (
    <div className="space-y-5">
      <div>
        <span className={labelClass}>Transaction</span>
        <div className="grid grid-cols-2 gap-2">
          {[{ value: '', label: 'Toutes' }, ...TRANSACTION_TYPES].map((t) => {
            const active = get('transaction') === t.value;
            return (
              <button
                key={t.value || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilters({ transaction: t.value })}
                className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-ocean bg-ocean text-white dark:border-azur dark:bg-azur'
                    : 'border-sable bg-white text-marine hover:border-ocean/40 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse'
                }`}
              >
                {t.value === 'location_saisonniere' ? 'Saisonnière' : t.label}
              </button>
            );
          })}
        </div>
      </div>

      <Select label="Type de bien" value={get('type')} onChange={(v) => updateFilters({ type: v })}>
        <option value="">Tous les types</option>
        {PROPERTY_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </Select>

      <Select label="Commune" value={get('commune')} onChange={(v) => updateFilters({ commune: v })}>
        <option value="">Toutes les communes</option>
        <optgroup label="Communes côtières">
          {COASTAL.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </optgroup>
        <optgroup label="Autres communes">
          {INLAND.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </optgroup>
      </Select>

      <div>
        <span className={labelClass}>Prix (DZU)</span>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('prix_min', 'Min')}
          {numberInput('prix_max', 'Max')}
        </div>
      </div>

      <div>
        <span className={labelClass}>Surface (m²)</span>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('surface_min', 'Min')}
          {numberInput('surface_max', 'Max')}
        </div>
      </div>

      <Select label="Chambres min." value={get('chambres')} onChange={(v) => updateFilters({ chambres: v })}>
        <option value="">Indifférent</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={String(n)}>
            {n}+
          </option>
        ))}
      </Select>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-marine/80 dark:text-blanc-casse/80">
        <input
          type="checkbox"
          checked={get('inclure_vendus') === '1'}
          onChange={(e) => updateFilters({ inclure_vendus: e.target.checked ? '1' : '' })}
          className="h-5 w-5 rounded border-sable text-ocean focus:ring-ocean dark:border-white/20"
        />
        Inclure les biens vendus / loués
      </label>
    </div>
  );
}

/** Phones and tablets: a "Filtres" button opening a full-screen panel. */
export function PropertyFiltersMobile({ total }: { total: number }) {
  const filters = useFilters();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-3 text-sm font-semibold sm:px-4 text-marine shadow-[0_8px_24px_-14px_rgba(10,37,64,0.35)] ring-1 ring-sable/70 transition-colors hover:ring-ocean/40 dark:bg-marine dark:text-blanc-casse dark:ring-white/15 lg:hidden"
        aria-haspopup="dialog"
        aria-label="Filtres"
      >
        <SlidersHorizontal className="h-4 w-4" />
        <span className="max-[379px]:hidden">Filtres</span>
        {filters.activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ocean px-1.5 text-xs text-white dark:bg-azur">
            {filters.activeCount}
          </span>
        )}
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="fixed inset-0 z-[1000] flex flex-col bg-blanc-casse dark:bg-nuit lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Filtres"
              >
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-sable/70 px-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-marine hover:bg-sable/50 dark:text-blanc-casse dark:hover:bg-marine/50"
                    aria-label="Fermer les filtres"
                  >
                    <X className="h-6 w-6" />
                  </button>
                  <h2 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">Filtres</h2>
                  <button
                    type="button"
                    onClick={filters.resetFilters}
                    disabled={filters.activeCount === 0}
                    className="h-11 rounded-full px-3 text-sm font-semibold text-ocean disabled:text-marine/30 dark:text-white dark:disabled:text-blanc-casse/30"
                  >
                    Effacer
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
                  <FilterFields filters={filters} />
                </div>

                <div className="shrink-0 border-t border-sable/70 bg-blanc-casse p-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-white/10 dark:bg-nuit">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white transition-colors hover:bg-azur"
                  >
                    {filters.isPending ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Mise à jour…
                      </>
                    ) : total === 0 ? (
                      'Aucun bien — modifier les filtres'
                    ) : (
                      `Voir ${total} bien${total > 1 ? 's' : ''}`
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
