import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { siteConfig } from '@/lib/config';
import { getFeaturedProperties, getLatestProperties } from '@/lib/db/queries';
import { HeroSection } from './_components/HeroSection';
import { PropertyGrid } from './_components/PropertyGrid';
import { WhyChooseUs } from './_components/WhyChooseUs';
import { CTABanner } from './_components/CTABanner';

export const metadata: Metadata = {
  title: `${siteConfig.name} | ${siteConfig.slogan}`,
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.slogan}`,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    type: 'website',
  },
};

export default async function HomePage() {
  const [featured, latest] = await Promise.all([
    getFeaturedProperties(6),
    getLatestProperties(6),
  ]);

  return (
    <>
      <Header />
      <main>
        <HeroSection />

        {/* Featured */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
                  Biens à la une
                </h2>
                <p className="mt-2 text-marine/60 dark:text-blanc-casse/60">
                  Notre sélection de biens d&apos;exception
                </p>
              </div>
              <Link
                href="/biens"
                className="hidden text-sm font-semibold text-ocean hover:underline dark:text-white sm:block"
              >
                Voir tout →
              </Link>
            </div>
            <PropertyGrid properties={featured} />
          </section>
        )}

        {/* Latest */}
        <section id="latest-properties" className="scroll-mt-20 bg-sable/20 dark:bg-marine/30">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
                  Nos derniers biens
                </h2>
                <p className="mt-2 text-marine/60 dark:text-blanc-casse/60">
                  Nos ajouts les plus récents
                </p>
              </div>
              <Link
                href="/biens"
                className="hidden text-sm font-semibold text-ocean hover:underline dark:text-white md:block"
              >
                Voir tout →
              </Link>
            </div>
            {latest.length > 0 ? (
              <PropertyGrid properties={latest} />
            ) : (
              <p className="text-sm text-marine/60 dark:text-blanc-casse/60">
                Aucun bien récent pour le moment.
              </p>
            )}
            <Link
              href="/biens"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-ocean px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 md:hidden"
            >
              Voir tous les biens
            </Link>
          </div>
        </section>

        <WhyChooseUs />
        <CTABanner />
      </main>
      <Footer />
    </>
  );
}
