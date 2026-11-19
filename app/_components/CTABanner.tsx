import Link from 'next/link';
import { Phone, MessageCircle } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { AnimatedSection } from '@/components/ui/AnimatedSection';

export function CTABanner() {
  return (
    <section className="relative overflow-hidden bg-marine py-16 dark:bg-nuit">
      {/* Decorative circles */}
      <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-ocean/10" />
      <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-or/10" />

      <AnimatedSection className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl font-bold text-blanc-casse sm:text-4xl">
          Vous avez un projet immobilier ?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-blanc-casse/70">
          Contactez-nous pour discuter de votre projet. Achat, vente ou location,
          nous sommes là pour vous accompagner.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {siteConfig.phone && (
            <a
              href={`tel:${siteConfig.phone}`}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-or px-6 font-semibold text-white transition-colors hover:bg-or/90"
            >
              <Phone className="h-5 w-5" />
              Appeler
            </a>
          )}
          {siteConfig.whatsapp && (
            <a
              href={`https://wa.me/${siteConfig.whatsapp.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-green-600 px-6 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <MessageCircle className="h-5 w-5" />
              WhatsApp
            </a>
          )}
          <Link
            href="/contact"
            className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-blanc-casse/30 px-6 font-semibold text-blanc-casse transition-colors hover:bg-blanc-casse/10"
          >
            Nous contacter
          </Link>
        </div>
      </AnimatedSection>
    </section>
  );
}
