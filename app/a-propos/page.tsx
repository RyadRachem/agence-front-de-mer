import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { siteConfig } from '@/lib/config';
import { Shield, Award, Handshake, Waves } from 'lucide-react';

export const metadata: Metadata = {
  title: 'À propos',
  description: `Découvrez ${siteConfig.name}, votre agence immobilière de confiance à Azeffoun, Tizi Ouzou.`,
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="relative flex min-h-[40vh] items-center justify-center overflow-hidden bg-marine dark:bg-nuit">
          <div className="absolute inset-0 opacity-20">
            <div
              className="h-full w-full bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1920&q=80')",
              }}
            />
          </div>
          <AnimatedSection className="relative z-10 text-center px-4">
            <Waves className="mx-auto h-12 w-12 text-or" />
            <h1 className="mt-4 font-heading text-4xl font-bold text-blanc-casse sm:text-5xl">
              À propos
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-blanc-casse/70">
              {siteConfig.name} — {siteConfig.slogan}
            </p>
          </AnimatedSection>
        </section>

        {/* Story */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <AnimatedSection>
            <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
              Notre histoire
            </h2>
            <div className="mt-6 space-y-4 text-marine/80 leading-relaxed dark:text-blanc-casse/80">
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
          </AnimatedSection>
        </section>

        {/* Values */}
        <section className="bg-sable/20 py-16 dark:bg-marine/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AnimatedSection className="text-center">
              <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
                Nos valeurs
              </h2>
            </AnimatedSection>

            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {[
                {
                  icon: Shield,
                  title: 'Transparence',
                  text: 'Nous croyons en une relation de confiance basée sur l\'honnêteté et la transparence totale dans chaque transaction.',
                },
                {
                  icon: Award,
                  title: 'Excellence',
                  text: 'Chaque bien est soigneusement sélectionné et vérifié pour répondre aux standards de qualité les plus exigeants.',
                },
                {
                  icon: Handshake,
                  title: 'Proximité',
                  text: 'Un accompagnement humain et personnalisé, de la première prise de contact jusqu\'à la remise des clés.',
                },
              ].map((value, idx) => (
                <AnimatedSection key={value.title} delay={idx * 0.15}>
                  <div className="rounded-xl border border-sable/50 bg-white p-6 text-center dark:border-marine/50 dark:bg-marine">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white">
                      <value.icon className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm text-marine/60 dark:text-blanc-casse/60">
                      {value.text}
                    </p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <AnimatedSection>
            <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
              Où nous trouver
            </h2>
            <p className="mt-4 text-lg text-marine/70 dark:text-blanc-casse/70">
              {siteConfig.address}
            </p>
          </AnimatedSection>
        </section>
      </main>
      <Footer />
    </>
  );
}
