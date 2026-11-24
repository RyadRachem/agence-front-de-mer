'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { PropertySearchForm } from './PropertySearchForm';

export function SearchAgain() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="mb-6">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
      >
        <Search className="h-4 w-4" />
        Faire une autre recherche
      </button>
      {isOpen && (
        <div className="mt-4 rounded-2xl bg-marine p-4 shadow-md dark:bg-nuit sm:p-6">
          <PropertySearchForm />
        </div>
      )}
    </section>
  );
}
