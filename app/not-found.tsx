import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Link from 'next/link';
import { AnimatedText } from '@/components/ui/AnimatedText';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <AnimatedText as="h1" mode="chars" trigger="load" stagger={0.06} className="font-heading text-7xl font-bold lining-nums text-soleil" text="404" />
        <AnimatedText as="h2" mode="words" trigger="load" delay={0.2} className="mt-4 font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Page introuvable" />
        <p className="mt-2 max-w-md text-marine/60 dark:text-blanc-casse/60">
          La page que vous recherchez n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-ocean px-6 font-semibold text-white transition-colors hover:bg-azur dark:bg-azur dark:hover:bg-ocean"
        >
          Retour à l&apos;accueil
        </Link>
      </main>
      <Footer />
    </>
  );
}
