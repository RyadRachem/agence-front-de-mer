import { Phone, CalendarCheck, Tag } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { getPhoneHref, getWhatsAppLink } from '@/lib/format';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { PriceDisplay } from './PriceDisplay';

interface ContactSidebarProps {
  propertyTitle: string;
  propertyReference: string;
  price: number;
  pricePeriod?: string | null;
  priceNegotiable?: boolean;
}

export function ContactSidebar({
  propertyTitle,
  propertyReference,
  price,
  pricePeriod,
  priceNegotiable,
}: ContactSidebarProps) {
  const hasPhone = Boolean(siteConfig.phone);
  const hasWhatsapp = Boolean(siteConfig.whatsapp);
  const whatsappHref = hasWhatsapp
    ? getWhatsAppLink(siteConfig.whatsapp, propertyTitle, propertyReference)
    : '';

  return (
    <>
      {/* Desktop: sticky box beside the content */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10">
          <PriceDisplay price={price} pricePeriod={pricePeriod} priceNegotiable={priceNegotiable} size="md" />
          <p className="mt-2 flex items-center gap-1.5 text-sm text-marine/60 dark:text-blanc-casse/60">
            <Tag className="h-3.5 w-3.5" />
            Réf. {propertyReference}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {hasWhatsapp && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Écrire sur WhatsApp
              </a>
            )}
            {hasPhone && (
              <a
                href={getPhoneHref(siteConfig.phone)}
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white transition-colors hover:bg-azur"
              >
                <Phone className="h-5 w-5" />
                {siteConfig.phone}
              </a>
            )}
            <a
              href="#demande-visite"
              className="flex h-12 items-center justify-center gap-2 rounded-full font-semibold text-ocean ring-1 ring-ocean/30 transition-colors hover:bg-ocean/5 dark:text-white dark:ring-white/20 dark:hover:bg-white/5"
            >
              <CalendarCheck className="h-5 w-5" />
              Demander une visite
            </a>
          </div>

          <p className="mt-5 text-center text-xs text-marine/50 dark:text-blanc-casse/50">
            Précisez la référence {propertyReference} pour une réponse rapide.
          </p>
        </div>
      </aside>

      {/* Phones and tablets: fixed bar (above the tab bar on phones) */}
      <div
        data-contact-bar
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="pointer-events-auto flex w-full max-w-[22rem] gap-1.5 rounded-full bg-white/80 p-1.5 shadow-[0_14px_36px_-10px_rgba(10,37,64,0.4)] ring-1 ring-black/5 backdrop-blur-xl dark:bg-marine/80 dark:ring-white/10 md:max-w-md">
          {hasPhone && (
            <a
              href={getPhoneHref(siteConfig.phone)}
              className="press flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white transition-colors hover:bg-azur"
            >
              <Phone className="h-5 w-5" />
              Appeler
            </a>
          )}
          {hasWhatsapp && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="press flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <WhatsAppIcon className="h-5 w-5" />
              WhatsApp
            </a>
          )}
          {!hasPhone && !hasWhatsapp && (
            <a
              href="#demande-visite"
              className="press flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white"
            >
              <CalendarCheck className="h-5 w-5" />
              Demander une visite
            </a>
          )}
        </div>
      </div>
    </>
  );
}
