import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { siteConfig } from '@/lib/config';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Facebook,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Contactez ${siteConfig.name} à Azeffoun, Tizi Ouzou. Téléphone, WhatsApp, email.`,
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="bg-marine py-20 dark:bg-nuit">
          <AnimatedSection className="mx-auto max-w-4xl px-4 text-center">
            <h1 className="font-heading text-4xl font-bold text-blanc-casse sm:text-5xl">
              Contactez-nous
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-blanc-casse/70">
              Nous sommes à votre écoute pour tout projet immobilier.
            </p>
          </AnimatedSection>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {/* Contact info */}
            <AnimatedSection>
              <div className="rounded-xl border border-sable/50 bg-white p-8 shadow-sm dark:border-marine/50 dark:bg-marine">
                <h2 className="font-heading text-2xl font-semibold text-marine dark:text-blanc-casse">
                  Nos coordonnées
                </h2>

                <div className="mt-6 space-y-5">
                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-marine dark:text-blanc-casse">
                        Téléphone
                      </p>
                      {siteConfig.phone ? (
                        <a
                          href={`tel:${siteConfig.phone}`}
                          className="text-ocean hover:underline dark:text-white"
                        >
                          {siteConfig.phone}
                        </a>
                      ) : (
                        <span className="text-marine/50 dark:text-blanc-casse/50">
                          —
                        </span>
                      )}
                    </div>
                  </div>

                  {/* WhatsApp */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-marine dark:text-blanc-casse">
                        WhatsApp
                      </p>
                      {siteConfig.whatsapp ? (
                        <a
                          href={`https://wa.me/${siteConfig.whatsapp.replace(/[^\d]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:underline"
                        >
                          {siteConfig.whatsapp}
                        </a>
                      ) : (
                        <span className="text-marine/50 dark:text-blanc-casse/50">
                          —
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-or/10 text-or">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-marine dark:text-blanc-casse">
                        Email
                      </p>
                      {siteConfig.email ? (
                        <a
                          href={`mailto:${siteConfig.email}`}
                          className="text-ocean hover:underline dark:text-white"
                        >
                          {siteConfig.email}
                        </a>
                      ) : (
                        <span className="text-marine/50 dark:text-blanc-casse/50">
                          —
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Facebook */}
                  {siteConfig.facebookUrl && (
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                        <Facebook className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-marine dark:text-blanc-casse">
                          Facebook
                        </p>
                        <a
                          href={siteConfig.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ocean hover:underline dark:text-white"
                        >
                          Suivez-nous
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Address */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-marine dark:text-blanc-casse">
                        Adresse
                      </p>
                      <p className="text-marine/70 dark:text-blanc-casse/70">
                        {siteConfig.address}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </AnimatedSection>

            {/* CTA card */}
            <AnimatedSection delay={0.15}>
              <div className="flex flex-col gap-6">
                <div className="rounded-xl border border-sable/50 bg-white p-8 shadow-sm dark:border-marine/50 dark:bg-marine">
                  <h2 className="font-heading text-2xl font-semibold text-marine dark:text-blanc-casse">
                    Besoin d&apos;aide ?
                  </h2>
                  <p className="mt-3 text-marine/70 dark:text-blanc-casse/70">
                    Notre équipe est disponible pour répondre à toutes vos questions
                    concernant l&apos;achat, la vente ou la location de biens
                    immobiliers à Azeffoun et sur la côte de Tizi Ouzou.
                  </p>

                  <div className="mt-6 flex flex-col gap-3">
                    {siteConfig.phone && (
                      <a
                        href={`tel:${siteConfig.phone}`}
                        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
                      >
                        <Phone className="h-5 w-5" />
                        Appeler maintenant
                      </a>
                    )}
                    {siteConfig.whatsapp && (
                      <a
                        href={`https://wa.me/${siteConfig.whatsapp.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
                      >
                        <MessageCircle className="h-5 w-5" />
                        Écrire sur WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-or/10 p-6 dark:bg-or/5">
                  <p className="text-sm font-medium text-or">
                    💡 Astuce
                  </p>
                  <p className="mt-1 text-sm text-marine/70 dark:text-blanc-casse/70">
                    Pour une réponse plus rapide, contactez-nous via WhatsApp en
                    précisant la référence du bien qui vous intéresse.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
