'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { PROPERTY_TYPES } from '@/lib/constants';

export function PropertyTypeBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedType = searchParams.get('type') ?? '';

  const selectType = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (type) {
      params.set('type', type);
    } else {
      params.delete('type');
    }
    const query = params.toString();
    router.push(query ? `/biens?${query}` : '/biens');
  };

  const options = [{ value: '', label: 'Tous' }, ...PROPERTY_TYPES];

  return (
    <nav
      aria-label="Filtrer par type de bien"
      className="mb-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
    >
      <div className="flex w-max min-w-full gap-2 pb-1">
        {options.map((option) => {
          const isSelected = selectedType === option.value;
          return (
            <button
              key={option.value || 'tous'}
              type="button"
              onClick={() => selectType(option.value)}
              aria-pressed={isSelected}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? 'border-ocean bg-ocean text-white dark:border-azur dark:bg-azur'
                  : 'border-sable/60 bg-white text-marine hover:border-ocean/50 hover:bg-ocean/5 hover:text-ocean dark:border-marine/50 dark:bg-marine dark:text-blanc-casse dark:hover:border-azur/50 dark:hover:bg-azur/10 dark:hover:text-white'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
