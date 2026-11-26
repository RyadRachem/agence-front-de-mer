import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PropertyGallery } from '@/components/properties/PropertyGallery';
import { PropertyFeatures } from '@/components/properties/PropertyFeatures';
import { PriceDisplay } from '@/components/properties/PriceDisplay';
import { ContactSidebar } from '@/components/properties/ContactSidebar';
import { VisitRequestForm } from '@/components/properties/VisitRequestForm';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { StatusBadge, TransactionBadge } from '@/components/ui/StatusBadge';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import {
  getPropertyBySlug,
  getSimilarProperties,
} from '@/lib/db/queries';
import { incrementViews } from '@/lib/actions/properties';
import { siteConfig } from '@/lib/config';
import { formatDate } from '@/lib/format';
import {
  MapPin,
  Maximize,
  BedDouble,
  Bath,
  Home,
  Calendar,
  Eye,
  Tag,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: 'Bien introuvable' };

  const cover = property.images?.find((img) => img.isCover) ?? property.images?.[0];

  return {
    title: property.title,
    description: property.description.slice(0, 160),
    openGraph: {
      title: property.title,
      description: property.description.slice(0, 160),
      url: `${siteConfig.siteUrl}/biens/${property.slug}`,
      images: cover ? [{ url: cover.imageUrl, width: 1200, height: 630 }] : [],
      type: 'article',
    },
  };
}

export default async function PropertyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) notFound();

  // Increment views (fire & forget, with cookie dedup)
  incrementViews(property.id);

  const similar = await getSimilarProperties(
    property.id,
    property.commune,
    property.type,
    4
  );

  const transactionLabels: Record<string, string> = {
    vente: 'Vente',
    location: 'Location',
    location_saisonniere: 'Location saisonnière',
  };

  const typeLabels: Record<string, string> = {
    appartement: 'Appartement',
    villa: 'Villa',
    terrain: 'Terrain',
    local: 'Local',
    autre: 'Autre',
  };

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${siteConfig.siteUrl}/biens/${property.slug}`,
    datePosted: property.createdAt.toISOString(),
    image: property.images?.map((img) => img.imageUrl) ?? [],
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'DZU',
      availability:
        property.status === 'disponible'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/SoldOut',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.commune,
      addressRegion: property.wilaya,
      addressCountry: 'DZ',
    },
  };

  return (
    <>
      <Header />
      <main className="pb-24 lg:pb-8">
        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Gallery */}
          <PropertyGallery images={property.images ?? []} title={property.title} />

          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {/* Main content */}
            <div className="lg:col-span-2">
              <AnimatedSection>
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <TransactionBadge type={property.transactionType} />
                  <StatusBadge status={property.status} size="md" />
                </div>

                {/* Title & ref */}
                <h1 className="mt-4 font-heading text-3xl font-bold text-marine dark:text-blanc-casse sm:text-4xl">
                  {property.title}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-marine/60 dark:text-blanc-casse/60">
                  <span className="flex items-center gap-1">
                    <Tag className="h-4 w-4" />
                    {property.reference}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {property.commune}, {property.wilaya}
                    {property.address && ` — ${property.address}`}
                  </span>
                </div>

                {/* Price */}
                <div className="mt-4">
                  <PriceDisplay
                    price={property.price}
                    pricePeriod={property.pricePeriod}
                    priceNegotiable={property.priceNegotiable}
                    size="lg"
                  />
                </div>
              </AnimatedSection>

              {/* Key specs */}
              <AnimatedSection delay={0.1}>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="flex flex-col items-center rounded-xl border border-sable/50 bg-white p-4 text-center dark:border-marine/50 dark:bg-marine">
                    <Maximize className="h-6 w-6 text-ocean dark:text-white" />
                    <span className="mt-2 font-heading text-xl font-bold text-marine dark:text-blanc-casse">
                      {property.surfaceSqm} m²
                    </span>
                    <span className="text-xs text-marine/60 dark:text-blanc-casse/60">
                      Surface
                    </span>
                  </div>

                  {property.rooms && (
                    <div className="flex flex-col items-center rounded-xl border border-sable/50 bg-white p-4 text-center dark:border-marine/50 dark:bg-marine">
                      <Home className="h-6 w-6 text-ocean dark:text-white" />
                      <span className="mt-2 font-heading text-xl font-bold text-marine dark:text-blanc-casse">
                        {property.rooms}
                      </span>
                      <span className="text-xs text-marine/60 dark:text-blanc-casse/60">
                        Pièces
                      </span>
                    </div>
                  )}

                  {property.bedrooms !== null && (
                    <div className="flex flex-col items-center rounded-xl border border-sable/50 bg-white p-4 text-center dark:border-marine/50 dark:bg-marine">
                      <BedDouble className="h-6 w-6 text-ocean dark:text-white" />
                      <span className="mt-2 font-heading text-xl font-bold text-marine dark:text-blanc-casse">
                        {property.bedrooms}
                      </span>
                      <span className="text-xs text-marine/60 dark:text-blanc-casse/60">
                        Chambre{property.bedrooms > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}

                  {property.bathrooms !== null && (
                    <div className="flex flex-col items-center rounded-xl border border-sable/50 bg-white p-4 text-center dark:border-marine/50 dark:bg-marine">
                      <Bath className="h-6 w-6 text-ocean dark:text-white" />
                      <span className="mt-2 font-heading text-xl font-bold text-marine dark:text-blanc-casse">
                        {property.bathrooms}
                      </span>
                      <span className="text-xs text-marine/60 dark:text-blanc-casse/60">
                        Salle{property.bathrooms > 1 ? 's' : ''} de bain
                      </span>
                    </div>
                  )}
                </div>
              </AnimatedSection>

              {/* Description */}
              <AnimatedSection delay={0.15}>
                <div className="mt-8">
                  <h2 className="font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                    Description
                  </h2>
                  <p className="mt-3 whitespace-pre-line leading-relaxed text-marine/80 dark:text-blanc-casse/80">
                    {property.description}
                  </p>
                </div>
              </AnimatedSection>

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <AnimatedSection delay={0.2}>
                  <div className="mt-8">
                    <h2 className="mb-3 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                      Équipements et caractéristiques
                    </h2>
                    <PropertyFeatures features={property.features} />
                  </div>
                </AnimatedSection>
              )}

              {/* Details table */}
              <AnimatedSection delay={0.25}>
                <div className="mt-8 rounded-xl border border-sable/50 bg-white p-5 dark:border-marine/50 dark:bg-marine">
                  <h2 className="mb-4 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                    Détails
                  </h2>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    <div className="flex justify-between col-span-2 sm:col-span-1">
                      <dt className="text-marine/60 dark:text-blanc-casse/60">
                        Type
                      </dt>
                      <dd className="font-medium text-marine dark:text-blanc-casse">
                        {typeLabels[property.type] ?? property.type}
                      </dd>
                    </div>
                    <div className="flex justify-between col-span-2 sm:col-span-1">
                      <dt className="text-marine/60 dark:text-blanc-casse/60">
                        Transaction
                      </dt>
                      <dd className="font-medium text-marine dark:text-blanc-casse">
                        {transactionLabels[property.transactionType] ??
                          property.transactionType}
                      </dd>
                    </div>
                    <div className="flex justify-between col-span-2 sm:col-span-1">
                      <dt className="text-marine/60 dark:text-blanc-casse/60">
                        Publié le
                      </dt>
                      <dd className="font-medium text-marine dark:text-blanc-casse">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(property.createdAt)}
                        </span>
                      </dd>
                    </div>
                    <div className="flex justify-between col-span-2 sm:col-span-1">
                      <dt className="text-marine/60 dark:text-blanc-casse/60">
                        Vues
                      </dt>
                      <dd className="font-medium text-marine dark:text-blanc-casse">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {property.views}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </AnimatedSection>

              {/* Visit request form */}
              <AnimatedSection delay={0.3}>
                <div className="mt-8">
                  <VisitRequestForm
                    propertyId={property.id}
                    propertyTitle={property.title}
                  />
                </div>
              </AnimatedSection>
            </div>

            {/* Sidebar */}
            <ContactSidebar
              propertyTitle={property.title}
              propertyReference={property.reference}
            />
          </div>

          {/* Similar properties */}
          {similar.length > 0 && (
            <section className="mt-16">
              <h2 className="mb-6 font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
                Biens similaires
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {similar.map((prop, i) => (
                  <PropertyCard key={prop.id} property={prop} index={i} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
