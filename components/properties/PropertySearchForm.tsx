'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { PROPERTY_TYPES } from '@/lib/constants';
import { getCommunesByWilaya } from '@/lib/data/tizi-ouzou-communes';

const communes = getCommunesByWilaya('Tizi Ouzou');
const coastal = communes.filter((c) => c.isCoastal).map((c) => c.name);
const inland = communes.filter((c) => !c.isCoastal).map((c) => c.name);

const TABS = [
  { value: 'vente', label: 'Acheter' },
  { value: 'location', label: 'Louer' },
  { value: 'location_saisonniere', label: 'Vacances' },
] as const;

interface PropertySearchFormProps {
  className?: string;
}

export function PropertySearchForm({ className = '' }: PropertySearchFormProps) {
  const router = useRouter();
  const [transaction, setTransaction] = useState<string>('vente');
  const [type, setType] = useState('');
  const [commune, setCommune] = useState('');

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (transaction) params.set('transaction', transaction);
    if (type) params.set('type', type);
    if (commune) params.set('commune', commune);
    const qs = params.toString();
    router.push(qs ? `/biens?${qs}` : '/biens');
  };

  const selectClass =
    'h-12 w-full cursor-pointer appearance-none rounded-xl border border-sable bg-white pl-4 pr-10 text-sm font-medium text-marine transition-colors hover:border-ocean/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit dark:text-blanc-casse';

  return (
    <form
      onSubmit={handleSearch}
      className={`rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-black/5 dark:bg-marine dark:ring-white/10 ${className}`}
      role="search"
      aria-label="Rechercher un bien"
    >
      {/* Transaction tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-sable/50 p-1 dark:bg-nuit/60" role="radiogroup" aria-label="Type de transaction">
        {TABS.map((tab) => {
          const active = transaction === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTransaction(tab.value)}
              className={`h-10 rounded-lg text-sm font-semibold transition-all ${
                active
                  ? 'bg-white text-marine shadow-sm dark:bg-ocean dark:text-white'
                  : 'text-marine/60 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-blanc-casse'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2 grid gap-2 p-1 sm:grid-cols-[1fr_1fr_auto]">
        <div className="relative">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={selectClass}
            aria-label="Type de bien"
          >
            <option value="">Tous les types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-marine/50 dark:text-blanc-casse/50" />
        </div>

        <div className="relative">
          <select
            value={commune}
            onChange={(e) => setCommune(e.target.value)}
            className={selectClass}
            aria-label="Commune"
          >
            <option value="">Toutes les communes</option>
            <optgroup label="Communes côtières">
              {coastal.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
            <optgroup label="Autres communes">
              {inland.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-marine/50 dark:text-blanc-casse/50" />
        </div>

        <button
          type="submit"
          className="press flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean px-6 font-semibold text-white shadow-md transition-colors hover:bg-azur"
        >
          <Search className="h-5 w-5" />
          Rechercher
        </button>
      </div>
    </form>
  );
}
