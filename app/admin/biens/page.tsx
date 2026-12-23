import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Pencil, Star, StarOff, Eye } from 'lucide-react';
import { getProperties } from '@/lib/db/queries';
import { formatPrice, formatDate } from '@/lib/format';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { Pagination } from '@/components/ui/Pagination';
import { Suspense } from 'react';
import { StatusToggle } from './StatusToggle';
import { FeaturedToggle } from './FeaturedToggle';
import { DeleteButton } from './DeleteButton';

export const metadata: Metadata = { title: 'Gestion des biens' };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminPropertiesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, Math.floor(Number(params.page)) || 1); // "abc" or "1.5" → a valid page

  const { properties, total } = await getProperties(
    { includeNonAvailable: true },
    { page, limit: ITEMS_PER_PAGE, sort: 'recent' }
  );

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
            Gestion des biens
          </h1>
          <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
            {total} bien{total !== 1 ? 's' : ''} au total
          </p>
        </div>
        <Link
          href="/admin/biens/nouveau"
          className="flex h-10 items-center gap-2 rounded-xl bg-ocean px-4 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
        >
          <Plus className="h-4 w-4" />
          Nouveau bien
        </Link>
      </div>

      {/* Table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-sable/50 bg-white dark:border-marine/50 dark:bg-marine">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-sable/30 dark:border-marine/30">
              <th className="px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60">
                Bien
              </th>
              <th className="hidden px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60 md:table-cell">
                Prix
              </th>
              <th className="hidden px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60 sm:table-cell">
                Statut
              </th>
              <th className="hidden px-4 py-3 text-center font-medium text-marine/60 dark:text-blanc-casse/60 lg:table-cell">
                Vues
              </th>
              <th className="hidden px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60 lg:table-cell">
                Date
              </th>
              <th className="px-4 py-3 text-right font-medium text-marine/60 dark:text-blanc-casse/60">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {properties.map((prop) => (
              <tr
                key={prop.id}
                className="border-b border-sable/20 last:border-0 dark:border-marine/20"
              >
                {/* Property info */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-sable/30 dark:bg-marine/50">
                      {prop.coverImage ? (
                        <Image
                          src={prop.coverImage.imageUrl}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-marine/30 dark:text-blanc-casse/30">
                          —
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/admin/biens/${prop.id}/modifier`}
                        className="block truncate font-medium text-marine hover:text-ocean dark:text-blanc-casse dark:hover:text-white"
                      >
                        {prop.title}
                      </Link>
                      <p className="text-xs text-marine/50 dark:text-blanc-casse/50">
                        {prop.reference} · {prop.commune}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Price */}
                <td className="hidden px-4 py-3 md:table-cell">
                  <span className="font-medium text-or">
                    {formatPrice(prop.price, prop.pricePeriod)}
                  </span>
                </td>

                {/* Status */}
                <td className="hidden px-4 py-3 sm:table-cell">
                  <StatusToggle propertyId={prop.id} currentStatus={prop.status} />
                </td>

                {/* Views */}
                <td className="hidden px-4 py-3 text-center lg:table-cell">
                  <span className="inline-flex items-center gap-1 text-marine/50 dark:text-blanc-casse/50">
                    <Eye className="h-3.5 w-3.5" />
                    {prop.views}
                  </span>
                </td>

                {/* Date */}
                <td className="hidden px-4 py-3 text-marine/60 dark:text-blanc-casse/60 lg:table-cell">
                  {formatDate(prop.createdAt)}
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <FeaturedToggle
                      propertyId={prop.id}
                      isFeatured={prop.isFeatured}
                    />
                    <Link
                      href={`/admin/biens/${prop.id}/modifier`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-marine/50 transition-colors hover:bg-sable/50 hover:text-ocean dark:text-blanc-casse/50 dark:hover:bg-marine/50 dark:hover:text-white"
                      aria-label={`Modifier ${prop.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <DeleteButton propertyId={prop.id} propertyTitle={prop.title} />
                  </div>
                </td>
              </tr>
            ))}
            {properties.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-marine/40 dark:text-blanc-casse/40"
                >
                  Aucun bien. Commencez par en créer un !
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Suspense>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          basePath="/admin/biens"
        />
      </Suspense>
    </div>
  );
}
