'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

/**
 * Shown instead of a blank crash page when something fails on the server
 * (database unreachable, unexpected error). The admin area has its own
 * header, so the site header and footer are left out there.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isAdmin = usePathname()?.startsWith('/admin') ?? false;

  return (
    <>
      {!isAdmin && <Header />}
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="font-heading text-3xl font-semibold text-dore dark:text-dore-clair sm:text-4xl">
          Un problème est survenu
        </h1>
        <p className="mt-3 max-w-md text-marine/60 dark:text-blanc-casse/60">
          La page n&apos;a pas pu être chargée. Réessayez dans un instant.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="press inline-flex h-12 items-center rounded-full bg-ocean px-6 font-semibold text-white transition-colors hover:bg-azur dark:bg-azur dark:hover:bg-ocean"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="press inline-flex h-12 items-center rounded-full border border-marine/15 px-6 font-semibold text-marine transition-colors hover:bg-marine/5 dark:border-white/20 dark:text-blanc-casse dark:hover:bg-white/10"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </main>
      {!isAdmin && <Footer />}
    </>
  );
}
