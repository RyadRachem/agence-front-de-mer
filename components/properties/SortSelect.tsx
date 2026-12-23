'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { ArrowUpDown, ChevronDown } from 'lucide-react';

const SORTS = [
  { value: '', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'surface', label: 'Plus grande surface' },
];

export function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value) params.set('tri', value);
    else params.delete('tri');
    const qs = params.toString();
    startTransition(() => router.push(qs ? `/biens?${qs}` : '/biens', { scroll: false }));
  };

  return (
    <label className="relative inline-flex min-w-0 items-center">
      <span className="sr-only">Trier par</span>
      <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 sm:left-3.5 text-marine/60 dark:text-blanc-casse/60" />
      <select
        value={searchParams.get('tri') ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full bg-white pl-8 pr-7 text-sm sm:pl-9 sm:pr-9 font-semibold text-marine shadow-[0_8px_24px_-14px_rgba(10,37,64,0.35)] ring-1 ring-sable/70 transition-colors hover:ring-ocean/40 focus:outline-none focus:ring-2 focus:ring-ocean/40 dark:bg-marine dark:text-blanc-casse dark:ring-white/15"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 sm:right-3.5 text-marine/50 dark:text-blanc-casse/50" />
    </label>
  );
}
