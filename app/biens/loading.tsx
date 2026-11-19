import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-sable/40 dark:bg-marine/40 ${className}`}
    />
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-md dark:bg-marine">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-4 border-t border-sable/30 pt-3 dark:border-marine/30">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>
    </div>
  );
}

export default function CatalogueLoading() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="mt-2 h-5 w-32" />
        </div>

        <div className="flex gap-8">
          {/* Filter sidebar skeleton */}
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="rounded-xl border border-sable/50 bg-white p-5 dark:border-marine/50 dark:bg-marine">
              <Skeleton className="mb-4 h-6 w-20" />
              <div className="space-y-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i}>
                    <Skeleton className="mb-1 h-3 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Cards skeleton */}
          <div className="flex-1">
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
