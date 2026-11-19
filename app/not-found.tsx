import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-6xl font-bold text-or">404</h1>
        <h2 className="mt-4 font-heading text-2xl font-semibold">
          Page introuvable
        </h2>
        <p className="mt-2 max-w-md text-marine/60 dark:text-blanc-casse/60">
          La page que vous recherchez n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center rounded-xl bg-ocean px-6 py-3 font-semibold text-white transition-colors hover:bg-azur dark:bg-azur dark:hover:bg-ocean"
        >
          Retour à l&apos;accueil
        </Link>
      </main>
      <Footer />
    </>
  );
}
