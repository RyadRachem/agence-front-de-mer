import type { Metadata } from 'next';
import { CdnImage as Image } from '@/components/ui/CdnImage';
import Link from 'next/link';
import { ShieldCheck, BadgeCheck, Handshake, Waves, ArrowRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { LocationMap } from '@/components/ui/LocationMap';
import { siteConfig, siteImages } from '@/lib/config';
import { getCommunesByWilaya } from '@/lib/data/tizi-ouzou-communes';
import { AnimatedText } from '@/components/ui/AnimatedText';

export const metadata: Metadata = {
  title: 'À propos',
  description: `Découvrez ${siteConfig.name}, votre agence immobilière de confiance à Azeffoun, Tizi Ouzou.`,
};

const values = [
  {
    icon: ShieldCheck,
    title: 'Transparence',
    text: "Une relation de confiance basée sur l'honnêteté et la transparence totale dans chaque transaction.",
  },
  {
    icon: BadgeCheck,
    title: 'Exigence',
    text: 'Chaque bien est soigneusement sélectionné et vérifié pour répondre aux standards de qualité les plus exigeants.',
  },
  {
    icon: Handshake,
    title: 'Proximité',
    text: "Un accompagnement humain et personnalisé, de la première prise de contact jusqu'à la remise des clés.",
  },
];

const coastalCommunes = getCommunesByWilaya('Tizi Ouzou')
  .filter((c) => c.isCoastal)
  .map((c) => c.name);

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-marine">
          <Image
            src={siteImages.about}
            alt="Falaises et phare au-dessus de la Méditerranée, côte kabyle"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[center_60%]"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-marine via-marine/60 to-marine/30" />
          <div className="mx-auto flex min-h-[50vh] max-w-7xl flex-col justify-end px-4 pb-10 pt-24 sm:px-6 sm:pb-14 lg:px-8">
            <AnimatedText as="h1" mode="chars" trigger="load" delay={0.05} className="max-w-3xl font-heading text-4xl font-bold leading-tight text-dore-clair sm:text-5xl" text="Une agence née sur la côte d’Azeffoun" />
          </div>
        </section>

        {/* Story */}
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-16 lg:px-8">
          <div>
            <AnimatedText as="h2" mode="words" trigger="view" className="font-heading text-[1.7rem] font-bold text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text={siteConfig.slogan} />
          </div>
          <div className="space-y-4 text-[15px] leading-relaxed text-marine/80 dark:text-blanc-casse/80 sm:text-base">
            <p>
              Implantée au cœur d&apos;Azeffoun, sur la magnifique côte de la wilaya
              de Tizi Ouzou, notre agence est née de la passion pour cette région
              exceptionnelle et de la volonté d&apos;offrir un service immobilier
              d&apos;excellence.
            </p>
            <p>
              Nous accompagnons nos clients dans leurs projets d&apos;achat, de vente
              et de location de biens immobiliers, avec une attention particulière
              pour les propriétés face à la mer qui font la richesse de notre littoral.
            </p>
            <p>
              Notre connaissance approfondie du marché local, combinée à notre engagement
              pour la transparence et la satisfaction client, nous permet de vous proposer
              les meilleures opportunités immobilières de la région.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="bg-sable/35 dark:bg-marine/30">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <AnimatedText as="h2" mode="chars" trigger="view" className="font-heading text-[1.7rem] font-bold text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text="Nos valeurs" />
            <AnimatedSection>
              <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-6">
                {values.map((value) => (
                  <div key={value.title} className="rounded-3xl bg-white p-6 ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ocean text-white">
                      <value.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-marine/65 dark:text-blanc-casse/65">{value.text}</p>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Area */}
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <AnimatedText as="h2" mode="words" trigger="view" className="font-heading text-[1.7rem] font-bold text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text="Tout le littoral de Tizi Ouzou" />
            <p className="mt-3 text-marine/70 dark:text-blanc-casse/70">
              Depuis notre agence, {siteConfig.address}, nous couvrons les communes
              côtières de la wilaya.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {coastalCommunes.map((name) => (
                <li key={name}>
                  <Link
                    href={`/biens?commune=${encodeURIComponent(name)}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-marine ring-1 ring-sable transition-colors hover:ring-ocean/40 dark:bg-marine dark:text-blanc-casse dark:ring-white/15"
                  >
                    <Waves className="h-4 w-4 text-ocean dark:text-azur" />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/biens"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ocean px-6 font-semibold text-white transition-colors hover:bg-azur"
            >
              Voir nos biens
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <AnimatedSection>
            <LocationMap query={siteConfig.mapQuery} title="Carte : Azeffoun, Tizi Ouzou" zoom={11} />
          </AnimatedSection>
        </section>

      </main>
      <Footer />
    </>
  );
}
