import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SearchX } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { PropertyFiltersMobile } from '@/components/properties/PropertyFilters';
import { PropertyTypeBar } from '@/components/properties/PropertyTypeBar';
import { SortSelect } from '@/components/properties/SortSelect';
import { CommuneFilter } from '@/components/properties/CommuneFilter';
import { Pagination } from '@/components/ui/Pagination';
import { getCommuneCounts, getProperties, type PropertyFilters as Filters } from '@/lib/db/queries';
import { siteConfig } from '@/lib/config';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { AnimatedText } from '@/components/ui/AnimatedText';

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

  const [{ properties, total }, communeRows] = await Promise.all([
    getProperties(filters, { page, sort, limit: ITEMS_PER_PAGE }),
    getCommuneCounts(),
  ]);
  const communeCounts = Object.fromEntries(communeRows.map((r) => [r.commune, r.total]));

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  // Title that reflects the search, e.g. "Biens à louer à Azeffoun"
  const transactionHeadings: Record<string, string> = {
    vente: 'Biens à vendre',
    location: 'Biens à louer',
    location_saisonniere: 'Locations saisonnières',
  };
  const transactionLabel = filters.transactionType
    ? transactionHeadings[filters.transactionType]
    : undefined;
  const heading = filters.commune
    ? `${transactionLabel ?? 'Nos biens'} à ${filters.commune}`
    : (transactionLabel ?? '');

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-0 sm:px-6 sm:pt-6 lg:px-8">
        {/* Page header, centered */}
        <div className="-mx-4 bg-sable/45 px-4 pb-6 pt-7 text-center dark:bg-marine/50 sm:mx-0 sm:rounded-3xl sm:px-8 sm:pt-10 lg:pb-14">
          <AnimatedText as="h1" mode="words" trigger="load" className="font-heading text-[1.75rem] font-bold text-dore dark:text-dore-clair sm:text-4xl" text={heading || 'Nos biens'} />
          <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60 sm:text-base">
            {total} bien{total !== 1 ? 's' : ''} disponible{total !== 1 ? 's' : ''}
            {!heading && ' sur la côte de Tizi Ouzou'}
          </p>
        </div>

        {/* Toolbar: types, town, filters (phones), sort */}
        <div className="sticky top-16 z-30 -mx-4 border-b border-sable/60 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-nuit/90 lg:static lg:mx-0 lg:-mt-7 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none lg:dark:bg-transparent">
          <Suspense>
            <PropertyTypeBar />
          </Suspense>
          <div className="mt-2.5 flex items-center gap-2 lg:mt-4 lg:justify-center">
            <Suspense>
              <CommuneFilter counts={communeCounts} />
              <PropertyFiltersMobile total={total} />
              <SortSelect />
            </Suspense>
          </div>
        </div>

        {/* Results */}
        <div className="mt-6 lg:mt-8">
            {total > 0 && (
              <p className="mb-4 hidden text-center text-sm text-marine/55 dark:text-blanc-casse/55 lg:block">
                Affichage de {(page - 1) * ITEMS_PER_PAGE + 1} à {Math.min(page * ITEMS_PER_PAGE, total)} sur {total}
              </p>
            )}

            {properties.length > 0 ? (
              <>
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {properties.map((property, index) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      index={index}
                      priority={index < 2}
                    />
                  ))}
                </div>

                <Suspense>
                  <Pagination currentPage={page} totalPages={totalPages} />
                </Suspense>
              </>
            ) : (
              /* Empty state */
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sable px-6 py-16 text-center dark:border-white/15">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sable/60 dark:bg-marine">
                  <SearchX className="h-7 w-7 text-marine/50 dark:text-blanc-casse/50" />
                </div>
                <h2 className="mt-4 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                  {filters.keyword
                    ? `Aucun résultat pour « ${filters.keyword} »`
                    : 'Aucun bien ne correspond à votre recherche'}
                </h2>
                <p className="mt-2 max-w-md text-sm text-marine/60 dark:text-blanc-casse/60">
                  Élargissez vos critères, ou contactez-nous : nous avons parfois des
                  biens qui ne sont pas encore en ligne.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/biens"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-ocean px-5 text-sm font-semibold text-white hover:bg-azur"
                  >
                    Voir tous les biens
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-ocean ring-1 ring-ocean/30 hover:bg-ocean/5 dark:text-white dark:ring-white/20"
                  >
                    Nous contacter
                  </Link>
                </div>
              </div>
            )}
        </div>
      </main>
      <Footer />
    </>
  );
}
