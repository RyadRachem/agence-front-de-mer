import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, MapPin, Maximize, BedDouble, Bath, Home, Calendar, Tag, Building2, Handshake } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PropertyGallery } from '@/components/properties/PropertyGallery';
import { PropertyFeatures } from '@/components/properties/PropertyFeatures';
import { PriceDisplay } from '@/components/properties/PriceDisplay';
import { ContactSidebar } from '@/components/properties/ContactSidebar';
import { VisitRequestForm } from '@/components/properties/VisitRequestForm';
import { PropertyCard } from '@/components/properties/PropertyCard';
import { ShareButton } from '@/components/properties/ShareButton';
import { ViewTracker } from '@/components/properties/ViewTracker';
import { StatusBadge, TransactionBadge } from '@/components/ui/StatusBadge';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { LocationMap } from '@/components/ui/LocationMap';
import { getPropertyBySlug, getSimilarProperties } from '@/lib/db/queries';
import { siteConfig } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/constants';
import { AnimatedText } from '@/components/ui/AnimatedText';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Each listing page is rendered on its first visit, then served from the
// cache. Admin changes refresh it right away (revalidatePath in the
// actions); the timer is only a safety net.
export const revalidate = 600;

export async function generateStaticParams() {
  return [];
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

  const similar = await getSimilarProperties(
    property.id,
    property.commune,
    property.type,
    3
  );

  const typeLabel = PROPERTY_TYPES.find((t) => t.value === property.type)?.label ?? property.type;
  const transactionLabel =
    TRANSACTION_TYPES.find((t) => t.value === property.transactionType)?.label ?? property.transactionType;

  // Only the specs that have a real value (no "0 chambre" on land)
  const bedrooms = property.bedrooms ?? 0;
  const bathrooms = property.bathrooms ?? 0;
  const specs: { icon: LucideIcon; value: string; label: string }[] = [
    { icon: Maximize, value: `${property.surfaceSqm} m²`, label: 'Surface' },
    ...(property.rooms ? [{ icon: Home, value: property.rooms, label: 'Type' }] : []),
    ...(bedrooms > 0
      ? [{ icon: BedDouble, value: String(bedrooms), label: `Chambre${bedrooms > 1 ? 's' : ''}` }]
      : []),
    ...(bathrooms > 0
      ? [{ icon: Bath, value: String(bathrooms), label: `Salle${bathrooms > 1 ? 's' : ''} de bain` }]
      : []),
  ];

  const details: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Building2, label: 'Type de bien', value: typeLabel },
    { icon: Handshake, label: 'Transaction', value: transactionLabel },
    { icon: Tag, label: 'Référence', value: property.reference },
    { icon: Calendar, label: 'Publié le', value: formatDate(property.createdAt) },
  ];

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
      <ViewTracker propertyId={property.id} />
      <main className="pb-12 lg:pb-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Back + share */}
          <div className="flex items-center justify-between gap-3 py-3 sm:py-5">
            <Link
              href="/biens"
              className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-marine/70 transition-colors hover:text-marine dark:text-blanc-casse/70 dark:hover:text-blanc-casse"
            >
              <ArrowLeft className="h-4 w-4" />
              Tous les biens
            </Link>
            <ShareButton title={property.title} />
          </div>

          <PropertyGallery images={property.images ?? []} title={property.title} />

          <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[1fr_360px] lg:gap-12">
            {/* Main content */}
            <div className="min-w-0">
              {/* Title block */}
              <div className="flex flex-wrap items-center gap-2">
                <TransactionBadge type={property.transactionType} />
                <StatusBadge status={property.status} size="md" />
              </div>

              <AnimatedText as="h1" mode="words" trigger="load" className="mt-3 font-heading text-[1.7rem] font-bold leading-tight text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text={property.title} />

              <p className="mt-2 flex items-start gap-1.5 text-marine/65 dark:text-blanc-casse/65">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {property.commune}, {property.wilaya}
                  {property.address && ` — ${property.address}`}
                </span>
              </p>

              {/* Price (the desktop box beside the content repeats it) */}
              <div className="mt-5 lg:hidden">
                <PriceDisplay
                  price={property.price}
                  pricePeriod={property.pricePeriod}
                  priceNegotiable={property.priceNegotiable}
                  size="lg"
                />
                <p className="mt-2 text-sm text-marine/55 dark:text-blanc-casse/55">Réf. {property.reference}</p>
              </div>

              {/* Key specs */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center gap-3 rounded-2xl bg-sable/40 px-4 py-3 dark:bg-marine/60 sm:min-w-40"
                  >
                    <spec.icon className="h-5 w-5 shrink-0 text-ocean dark:text-azur" />
                    <div>
                      <p className="font-semibold leading-tight text-marine dark:text-blanc-casse">{spec.value}</p>
                      <p className="text-xs text-marine/60 dark:text-blanc-casse/60">{spec.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Description */}
              <section className="mt-10">
                <AnimatedText as="h2" mode="chars" trigger="view" className="font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Description" />
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-marine/80 dark:text-blanc-casse/80 sm:text-base">
                  {property.description}
                </p>
              </section>

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <AnimatedSection>
                  <section className="mt-10">
                    <AnimatedText as="h2" mode="chars" trigger="view" className="mb-4 font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Équipements" />
                    <PropertyFeatures features={property.features} />
                  </section>
                </AnimatedSection>
              )}

              {/* Details */}
              <AnimatedSection>
                <section className="mt-10">
                  <AnimatedText as="h2" mode="chars" trigger="view" className="mb-4 font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Détails" />
                  <dl className="grid gap-px overflow-hidden rounded-2xl bg-sable/70 ring-1 ring-sable/70 dark:bg-white/10 dark:ring-white/10 sm:grid-cols-2">
                    {details.map((item) => (
                      <div key={item.label} className="flex items-center justify-between gap-4 bg-white px-4 py-3.5 dark:bg-marine">
                        <dt className="flex items-center gap-2 text-sm text-marine/60 dark:text-blanc-casse/60">
                          <item.icon className="h-4 w-4" />
                          {item.label}
                        </dt>
                        <dd className="text-right text-sm font-semibold text-marine dark:text-blanc-casse">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </AnimatedSection>

              {/* Map */}
              <AnimatedSection>
                <section className="mt-10">
                  <AnimatedText as="h2" mode="chars" trigger="view" className="font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Localisation" />
                  <p className="mb-4 mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
                    Emplacement approximatif : {property.commune}, {property.wilaya}
                  </p>
                  <LocationMap
                    query={`${property.commune}, ${property.wilaya}, Algérie`}
                    title={`Carte de ${property.commune}`}
                  />
                </section>
              </AnimatedSection>

              {/* Visit request form */}
              <AnimatedSection>
                <div className="mt-10">
                  <VisitRequestForm propertyId={property.id} propertyTitle={property.title} />
                </div>
              </AnimatedSection>
            </div>

            {/* Price + contact (desktop box, phone bottom bar) */}
            <ContactSidebar
              propertyTitle={property.title}
              propertyReference={property.reference}
              price={property.price}
              pricePeriod={property.pricePeriod}
              priceNegotiable={property.priceNegotiable}
            />
          </div>

          {/* Similar properties */}
          {similar.length > 0 && (
            <section className="mt-16 border-t border-sable/60 pt-12 dark:border-white/10">
              <AnimatedText as="h2" mode="words" trigger="view" className="mb-6 font-heading text-3xl font-bold text-dore dark:text-dore-clair" text="Biens similaires" />
              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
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
