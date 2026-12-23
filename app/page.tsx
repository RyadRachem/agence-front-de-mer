import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { siteConfig } from '@/lib/config';
import { getFeaturedProperties, getLatestProperties } from '@/lib/db/queries';
import { HeroSection } from './_components/HeroSection';
import { PropertyGrid } from './_components/PropertyGrid';
import { FeaturedSpotlight } from './_components/FeaturedSpotlight';
import { WhyChooseUs } from './_components/WhyChooseUs';
import { AnimatedText } from '@/components/ui/AnimatedText';

// Rebuild the page at most once a minute so new or edited listings appear
// without a redeploy (not every admin action refreshes "/").
export const revalidate = 60;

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

function SectionHeading({
  title,
  showAll = true,
}: {
  title: string;
  showAll?: boolean;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <AnimatedText as="h2" mode="words" trigger="view" className="font-heading text-[1.7rem] font-bold text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text={title} />
      </div>
      {showAll && (
        <Link
          href="/biens"
          className="hidden shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-ocean ring-1 ring-ocean/20 transition-colors hover:bg-ocean hover:text-white dark:text-white dark:ring-white/20 sm:inline-flex"
        >
          Voir tous les biens
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [featured, latestRaw] = await Promise.all([
    getFeaturedProperties(6),
    getLatestProperties(12),
  ]);

  // Don't show the same property twice on the page
  const featuredIds = new Set(featured.map((p) => p.id));
  const latest = latestRaw.filter((p) => !featuredIds.has(p.id)).slice(0, 6);

  return (
    <>
      <Header />
      <main>
        <HeroSection />

        {/* Featured */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-20 lg:px-8">
            <SectionHeading
              title={featured.length > 1 ? 'Nos coups de cœur' : 'Notre coup de cœur'}
              showAll={latest.length === 0}
            />
            {featured.length === 1 ? (
              <FeaturedSpotlight property={featured[0]} />
            ) : (
              <PropertyGrid properties={featured} />
            )}
          </section>
        )}

        {/* Latest */}
        {latest.length > 0 && (
          <section id="latest-properties" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-20 lg:px-8">
            <SectionHeading title="Nos derniers biens" />
            <PropertyGrid properties={latest} />
          </section>
        )}

        {featured.length === 0 && latest.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
            <p className="rounded-2xl bg-sable/40 p-8 text-center text-marine/70 dark:bg-marine/40 dark:text-blanc-casse/70">
              Nos prochains biens arrivent bientôt. Contactez-nous pour connaître nos
              offres du moment.
            </p>
          </section>
        )}

        <div className="mx-auto max-w-7xl px-4 pt-8 sm:hidden">
          <Link
            href="/biens"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white transition-colors hover:bg-azur"
          >
            Voir tous les biens
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <WhyChooseUs />
      </main>
      <Footer />
    </>
  );
}
