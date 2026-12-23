import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import { getVisitRequests } from '@/lib/db/queries';
import { formatDateTime, formatPhone } from '@/lib/format';
import { Pagination } from '@/components/ui/Pagination';
import { ITEMS_PER_PAGE } from '@/lib/constants';
import { RequestActions } from './RequestActions';

export const metadata: Metadata = { title: 'Demandes de visite' };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminVisitRequestsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, Math.floor(Number(params.page)) || 1); // "abc" or "1.5" → a valid page
  const filter = params.filtre === 'non_lues' ? false : undefined;

  const { requests, total } = await getVisitRequests({
    page,
    limit: ITEMS_PER_PAGE,
    isRead: filter,
  });

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
            Demandes de visite
          </h1>
          <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
            {total} demande{total !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 rounded-lg bg-sable/30 p-1 dark:bg-marine/30">
          <Link
            href="/admin/demandes"
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === undefined
                ? 'bg-white text-marine shadow-sm dark:bg-marine dark:text-blanc-casse'
                : 'text-marine/60 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-blanc-casse'
            }`}
          >
            Toutes
          </Link>
          <Link
            href="/admin/demandes?filtre=non_lues"
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === false
                ? 'bg-white text-marine shadow-sm dark:bg-marine dark:text-blanc-casse'
                : 'text-marine/60 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-blanc-casse'
            }`}
          >
            Non lues
          </Link>
        </div>
      </div>

      {/* List */}
      <div className="mt-6 space-y-3">
        {requests.map((req) => (
          <div
            key={req.id}
            className={`rounded-xl border p-5 transition-shadow hover:shadow-md ${
              req.isRead
                ? 'border-sable/50 bg-white dark:border-marine/50 dark:bg-marine'
                : 'border-ocean/30 bg-ocean/5 dark:border-azur/30 dark:bg-azur/5'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-marine dark:text-blanc-casse">
                    {req.name}
                  </h3>
                  {!req.isRead && (
                    <span className="rounded-full bg-ocean px-2 py-0.5 text-[10px] font-bold text-white dark:bg-azur">
                      Nouveau
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
                  <a
                    href={`tel:${req.phone}`}
                    className="text-ocean hover:underline dark:text-white"
                  >
                    {formatPhone(req.phone)}
                  </a>
                  <span className="mx-2">·</span>
                  {formatDateTime(req.createdAt)}
                </p>

                {req.property && (
                  <p className="mt-1 text-sm">
                    <span className="text-marine/50 dark:text-blanc-casse/50">
                      Bien :{' '}
                    </span>
                    <Link
                      href={`/biens/${req.property.slug}`}
                      target="_blank"
                      className="font-medium text-ocean hover:underline dark:text-white"
                    >
                      {req.property.title}
                    </Link>
                    <span className="ml-1 text-xs text-marine/40 dark:text-blanc-casse/40">
                      ({req.property.reference})
                    </span>
                  </p>
                )}

                {req.message && (
                  <p className="mt-2 rounded-lg bg-sable/20 p-3 text-sm text-marine/80 dark:bg-marine/20 dark:text-blanc-casse/80">
                    {req.message}
                  </p>
                )}
              </div>

              <RequestActions requestId={req.id} isRead={req.isRead} />
            </div>
          </div>
        ))}

        {requests.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sable/50 py-16 text-center dark:border-marine/50">
            <MessageSquare className="h-10 w-10 text-marine/20 dark:text-blanc-casse/20" />
            <p className="mt-3 font-medium text-marine/40 dark:text-blanc-casse/40">
              {filter === false
                ? 'Aucune demande non lue'
                : 'Aucune demande de visite'}
            </p>
          </div>
        )}
      </div>

      <Suspense>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          basePath="/admin/demandes"
        />
      </Suspense>
    </div>
  );
}
