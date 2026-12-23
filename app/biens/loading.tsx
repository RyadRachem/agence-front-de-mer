import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-sable/60 dark:bg-marine/50 ${className}`} />;
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4 sm:p-5">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex gap-4 border-t border-sable/60 pt-3 dark:border-white/10">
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
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="mt-2 h-5 w-56" />

        <div className="mt-5 flex gap-2 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-24 shrink-0 rounded-full" />
          ))}
        </div>

        <div className="mt-6 flex gap-8">
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="space-y-5 rounded-2xl bg-white p-5 ring-1 ring-sable/80 dark:bg-marine dark:ring-white/10">
              <Skeleton className="h-6 w-20" />
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="mb-1.5 h-3 w-24" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </aside>

          <div className="flex-1">
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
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
