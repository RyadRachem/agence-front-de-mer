'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutGrid,
  Building2,
  House,
  Trees,
  Store,
  Shapes,
  type LucideIcon,
} from 'lucide-react';
import { PROPERTY_TYPES } from '@/lib/constants';

const ICONS: Record<string, LucideIcon> = {
  '': LayoutGrid,
  appartement: Building2,
  villa: House,
  terrain: Trees,
  local: Store,
  autre: Shapes,
};

/** Property types as one centered segmented bar (scrolls sideways on small phones). */
export function PropertyTypeBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedType = searchParams.get('type') ?? '';

  const selectType = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (type) params.set('type', type);
    else params.delete('type');
    const query = params.toString();
    router.push(query ? `/biens?${query}` : '/biens', { scroll: false });
  };

  const options = [{ value: '', label: 'Tous' }, ...PROPERTY_TYPES];

  return (
    <nav
      aria-label="Filtrer par type de bien"
      className="no-scrollbar -mx-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
    >
      <div className="mx-auto flex w-max gap-1 rounded-full bg-white p-1.5 shadow-[0_8px_24px_-14px_rgba(10,37,64,0.35)] ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10">
        {options.map((option) => {
          const isSelected = selectedType === option.value;
          const Icon = ICONS[option.value] ?? Shapes;
          return (
            <button
              key={option.value || 'tous'}
              type="button"
              onClick={() => selectType(option.value)}
              aria-pressed={isSelected}
              className={`press flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold ${
                isSelected
                  ? 'bg-marine text-white shadow-md dark:bg-white dark:text-marine'
                  : 'text-marine/65 hover:bg-sable/60 hover:text-marine dark:text-blanc-casse/70 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={isSelected ? 2.3 : 1.9} />
              {option.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
