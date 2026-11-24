'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/constants';
import { getTiziOuzouCommunes } from '@/lib/data/tizi-ouzou-communes';

const communes = getTiziOuzouCommunes();

interface PropertySearchFormProps {
  className?: string;
}

export function PropertySearchForm({ className = '' }: PropertySearchFormProps) {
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
    <div className={`rounded-3xl border border-white/25 bg-marine/35 p-4 shadow-2xl backdrop-blur-md sm:p-6 ${className}`}>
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
            type="button"
            onClick={handleSearch}
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-ocean text-white shadow-md transition-colors hover:bg-azur"
            aria-label="Rechercher"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
