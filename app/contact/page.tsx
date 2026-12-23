import type { Metadata } from 'next';
import type { LucideIcon } from 'lucide-react';
import { Phone, Mail, MapPin, Facebook } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { LocationMap } from '@/components/ui/LocationMap';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { siteConfig } from '@/lib/config';
import { formatWhatsAppNumber, getPhoneHref, getWhatsAppMessageLink } from '@/lib/format';
import { WhatsAppMessageForm } from './WhatsAppMessageForm';
import { AnimatedText } from '@/components/ui/AnimatedText';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Contactez ${siteConfig.name} à Azeffoun, Tizi Ouzou. Téléphone, WhatsApp, email.`,
};

type ContactItem = {
  icon: LucideIcon | typeof WhatsAppIcon;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  iconClass: string;
};

export default function ContactPage() {
  const items: ContactItem[] = [
    ...(siteConfig.phone
      ? [{
          icon: Phone,
          label: 'Téléphone',
          value: siteConfig.phone,
          href: getPhoneHref(siteConfig.phone),
          iconClass: 'bg-ocean text-white',
        }]
      : []),
    ...(siteConfig.whatsapp
      ? [{
          icon: WhatsAppIcon,
          label: 'WhatsApp',
          value: formatWhatsAppNumber(siteConfig.whatsapp),
          href: getWhatsAppMessageLink(siteConfig.whatsapp, 'Bonjour, je vous contacte depuis votre site.'),
          external: true,
          iconClass: 'bg-green-600 text-white',
        }]
      : []),
    {
      icon: Mail,
      label: 'Email',
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
      iconClass: 'bg-soleil text-marine',
    },
    ...(siteConfig.facebookUrl
      ? [{
          icon: Facebook,
          label: 'Facebook',
          value: 'Suivez-nous',
          href: siteConfig.facebookUrl,
          external: true,
          iconClass: 'bg-blue-600 text-white',
        }]
      : []),
  ];

  return (
    <>
      <Header />
      <main className="pb-16">
        {/* Hero */}
        <section className="bg-marine dark:bg-nuit">
          <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8">
            <AnimatedText as="h1" mode="chars" trigger="load" delay={0.05} className="font-heading text-4xl font-bold text-dore-clair sm:text-5xl" text="Parlons de votre projet" />
            <p className="mt-3 max-w-xl text-blanc-casse/75 sm:text-lg">
              Achat, vente ou location à Azeffoun et sur la côte : nous vous répondons
              rapidement, par téléphone ou sur WhatsApp.
            </p>
          </div>
        </section>

        <div
          className={`mx-auto -mt-16 grid gap-6 px-4 sm:px-6 lg:gap-8 lg:px-8 ${
            siteConfig.whatsapp ? 'max-w-7xl lg:grid-cols-[1fr_1.15fr]' : 'max-w-3xl'
          }`}
        >
          {/* Contact details */}
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-2 shadow-lg ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10">
              {items.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex min-h-16 items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-sable/40 dark:hover:bg-white/5"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}>
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium uppercase tracking-wide text-marine/55 dark:text-blanc-casse/55">
                      {item.label}
                    </span>
                    <span className="block break-words font-semibold text-marine dark:text-blanc-casse">
                      {item.value}
                    </span>
                  </span>
                </a>
              ))}
              <div className="flex min-h-16 items-center gap-4 rounded-2xl px-3 py-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sable text-marine dark:bg-nuit dark:text-blanc-casse">
                  <MapPin className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-medium uppercase tracking-wide text-marine/55 dark:text-blanc-casse/55">
                    Adresse
                  </span>
                  <span className="block font-semibold text-marine dark:text-blanc-casse">{siteConfig.address}</span>
                </span>
              </div>
            </div>

            <AnimatedSection>
              <LocationMap query={siteConfig.mapQuery} title="Carte : Azeffoun, Tizi Ouzou" />
            </AnimatedSection>
          </div>

          {/* Message, sent through WhatsApp */}
          {siteConfig.whatsapp && (
          <div className="rounded-3xl bg-white p-5 shadow-lg ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10 sm:p-8 lg:self-start">
            <AnimatedText as="h2" mode="words" trigger="view" className="font-heading text-2xl font-semibold text-dore dark:text-dore-clair" text="Envoyez-nous un message" />
            <p className="mb-6 mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
              Pour un bien précis, indiquez sa référence (ex. REF-0004).
            </p>
            <WhatsAppMessageForm whatsapp={siteConfig.whatsapp} />
          </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
