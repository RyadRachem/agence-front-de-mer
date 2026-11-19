import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { PropertyFilters } from '@/components/properties/PropertyFilters';
import { Pagination } from '@/components/ui/Pagination';
import { getProperties, type PropertyFilters as Filters } from '@/lib/db/queries';
import { siteConfig } from '@/lib/config';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { Search, RotateCcw } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Nos biens',
  description: `Découvrez nos biens immobiliers à Azeffoun et sur la côte de Tizi Ouzou. ${siteConfig.name}`,
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CataloguePage({ searchParams }: PageProps) {
  const params = await searchParams;

  const getString = (key: string): string | undefined => {
    const val = params[key];
    return typeof val === 'string' && val.trim() ? val.trim() : undefined;
  };
  const getNumber = (key: string): number | undefined => {
    const val = getString(key);
    if (!val) return undefined;

    const number = Number(val);
    return Number.isFinite(number) ? number : undefined;
  };

  const filters: Filters = {
    type: getString('type'),
    transactionType: getString('transaction'),
    commune: getString('commune'),
    priceMin: getNumber('prix_min'),
    priceMax: getNumber('prix_max'),
    surfaceMin: getNumber('surface_min'),
    surfaceMax: getNumber('surface_max'),
    bedrooms: getNumber('chambres'),
    keyword: getString('q'),
    includeNonAvailable: getString('inclure_vendus') === '1',
  };

  const sort = (getString('tri') as 'recent' | 'price_asc' | 'price_desc' | 'surface') ?? 'recent';
  const parsedPage = Number(getString('page') ?? '1');
  const page = Math.max(1, Number.isFinite(parsedPage) ? parsedPage : 1);

  const { properties, total } = await getProperties(filters, {
    page,
    sort,
    limit: ITEMS_PER_PAGE,
  });

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
            Nos biens
          </h1>
          <p className="mt-1 text-marine/60 dark:text-blanc-casse/60">
            {total} bien{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex gap-8">
          {/* Filters sidebar */}
          <Suspense>
            <PropertyFilters />
          </Suspense>

          {/* Results */}
          <div className="flex-1">
            {properties.length > 0 ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {properties.map((property, index) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      index={index}
                    />
                  ))}
                </div>

                <Suspense>
                  <Pagination currentPage={page} totalPages={totalPages} />
                </Suspense>
              </>
            ) : (
              /* Empty state */
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sable/50 py-20 text-center dark:border-marine/50">
                <Search className="h-12 w-12 text-marine/20 dark:text-blanc-casse/20" />
                <h2 className="mt-4 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                  Aucun bien ne correspond à vos critères
                </h2>
                <p className="mt-2 max-w-md text-sm text-marine/60 dark:text-blanc-casse/60">
                  Essayez d&apos;élargir vos filtres ou de modifier votre recherche.
                </p>
                <Link
                  href="/biens"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
                >
                  <RotateCcw className="h-4 w-4" />
                  Réinitialiser les filtres
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
