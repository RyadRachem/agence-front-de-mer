'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MapPin, ChevronDown, Check, Search, Loader2 } from 'lucide-react';
import { getCommunesByWilaya } from '@/lib/data/tizi-ouzou-communes';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'fr');
const COMMUNES = getCommunesByWilaya('Tizi Ouzou');
const COASTAL = COMMUNES.filter((c) => c.isCoastal).sort(byName);
const INLAND = COMMUNES.filter((c) => !c.isCoastal).sort(byName);

/** "Café" and "cafe" match, so accents don't get in the way of searching. */
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

interface CommuneFilterProps {
  /** Number of available properties per commune */
  counts: Record<string, number>;
}

/**
 * Town picker: opens on hover (mouse) or tap, lists every commune of the
 * wilaya of Tizi Ouzou, coastal ones first, with a search box.
 */
export function CommuneFilter({ counts }: CommuneFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selected = searchParams.get('commune') ?? '';
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const choose = (commune: string) => {
    setOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (commune) params.set('commune', commune);
    else params.delete('commune');
    const qs = params.toString();
    startTransition(() => router.push(qs ? `/biens?${qs}` : '/biens', { scroll: false }));
  };

  const q = normalize(query.trim());
  const matches = (name: string) => !q || normalize(name).includes(q);
  const coastal = COASTAL.filter((c) => matches(c.name));
  const inland = INLAND.filter((c) => matches(c.name));
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  const option = (name: string, value: string, count: number) => {
    const isSelected = selected === value;
    return (
      <li key={value || 'all'}>
        <button
          type="button"
          onClick={() => choose(value)}
          aria-pressed={isSelected}
          className={`flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm transition-colors ${
            isSelected
              ? 'bg-ocean font-semibold text-white dark:bg-azur'
              : 'text-marine hover:bg-sable/60 dark:text-blanc-casse dark:hover:bg-white/10'
          }`}
        >
          <span className="min-w-0 flex-1 truncate">{name}</span>
          {count > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                isSelected ? 'bg-white/20 text-white' : 'bg-soleil/25 text-soleil-fonce dark:text-soleil'
              }`}
            >
              {count}
            </span>
          )}
          {isSelected && <Check className="h-4 w-4 shrink-0" />}
        </button>
      </li>
    );
  };

  const groupTitle =
    'px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-marine/45 dark:text-blanc-casse/45';

  return (
    <div
      ref={rootRef}
      className="relative min-w-[6.5rem]"
      onMouseEnter={() => {
        if (!canHover()) return;
        window.clearTimeout(closeTimer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (!canHover()) return;
        closeTimer.current = window.setTimeout(() => setOpen(false), 180);
      }}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => (canHover() ? true : !o))}
        className={`press inline-flex h-11 max-w-full items-center gap-2 rounded-full px-3 text-sm font-semibold ring-1 sm:px-4 ${
          selected
            ? 'bg-white text-ocean shadow-[0_8px_24px_-14px_rgba(10,37,64,0.35)] ring-ocean/40 dark:bg-marine dark:text-white dark:ring-white/30'
            : 'bg-white text-marine shadow-[0_8px_24px_-14px_rgba(10,37,64,0.35)] ring-sable/70 hover:ring-ocean/40 dark:bg-marine dark:text-blanc-casse dark:ring-white/10'
        }`}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MapPin className="h-4 w-4 shrink-0" />
        )}
        <span className="min-w-0 truncate lg:max-w-[12rem]">
          {selected || (
            <>
              <span className="sm:hidden">Ville</span>
              <span className="hidden sm:inline">Toutes les villes</span>
            </>
          )}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 opacity-60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-[70] pt-2 lg:left-1/2 lg:-translate-x-1/2">
          <div
            role="dialog"
            aria-label="Choisir une ville"
            className="animate-pop w-[min(92vw,30rem)] rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10"
          >
            <div className="relative p-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-marine/40 dark:text-blanc-casse/50" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher une ville…"
                aria-label="Rechercher une ville"
                autoComplete="off"
                className="h-10 w-full rounded-xl bg-sable/40 pl-9 pr-3 text-sm text-marine placeholder:text-marine/40 focus:outline-none focus:ring-2 focus:ring-ocean/30 dark:bg-nuit/60 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40 [&::-webkit-search-cancel-button]:hidden"
              />
            </div>

            <div className="max-h-[min(50vh,22rem)] overflow-y-auto overscroll-contain px-1 pb-1">
              {!q && <ul className="pt-1">{option('Toutes les villes', '', total)}</ul>}

              {coastal.length > 0 && (
                <>
                  <p className={groupTitle}>Communes côtières</p>
                  <ul className="grid gap-0.5 sm:grid-cols-2">
                    {coastal.map((c) => option(c.name, c.name, counts[c.name] ?? 0))}
                  </ul>
                </>
              )}

              {inland.length > 0 && (
                <>
                  <p className={groupTitle}>Autres communes</p>
                  <ul className="grid gap-0.5 sm:grid-cols-2">
                    {inland.map((c) => option(c.name, c.name, counts[c.name] ?? 0))}
                  </ul>
                </>
              )}

              {coastal.length === 0 && inland.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-marine/55 dark:text-blanc-casse/55">
                  Aucune ville trouvée
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
