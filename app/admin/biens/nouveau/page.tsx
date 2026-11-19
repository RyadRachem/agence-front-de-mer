import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { PropertyForm } from '../PropertyForm';

export const metadata: Metadata = { title: 'Nouveau bien' };

export default function NewPropertyPage() {
  return (
    <div>
      <div className="mb-6">
        <Link
          href="/admin/biens"
          className="inline-flex items-center gap-1 text-sm text-marine/60 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-blanc-casse"
        >
          <ChevronLeft className="h-4 w-4" />
          Retour aux biens
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
          Nouveau bien
        </h1>
      </div>

      <PropertyForm mode="create" />
    </div>
  );
}
