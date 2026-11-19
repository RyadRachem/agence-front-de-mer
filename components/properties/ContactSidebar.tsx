import { Phone, MessageCircle } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { getWhatsAppLink } from '@/lib/format';

interface ContactSidebarProps {
  propertyTitle: string;
  propertyReference: string;
}

export function ContactSidebar({
  propertyTitle,
  propertyReference,
}: ContactSidebarProps) {
  const hasPhone = Boolean(siteConfig.phone);
  const hasWhatsapp = Boolean(siteConfig.whatsapp);

  return (
    <>
      {/* Desktop sticky sidebar */}
      <div className="hidden lg:block">
        <div className="sticky top-24 rounded-xl border border-sable/50 bg-white p-6 shadow-md dark:border-marine/50 dark:bg-marine">
          <h3 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
            Intéressé par ce bien ?
          </h3>

          {hasPhone ? (
            <p className="mt-3 text-sm text-marine/70 dark:text-blanc-casse/70">
              Pour plus d&apos;informations, contactez-nous directement au{' '}
              <a
                href={`tel:${siteConfig.phone}`}
                className="font-semibold text-ocean hover:underline dark:text-white"
              >
                {siteConfig.phone}
              </a>
            </p>
          ) : (
            <p className="mt-3 text-sm text-marine/70 dark:text-blanc-casse/70">
              Contactez-nous pour plus d&apos;informations.
            </p>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {hasPhone && (
              <a
                href={`tel:${siteConfig.phone}`}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
              >
                <Phone className="h-5 w-5" />
                Appeler
              </a>
            )}
            {hasWhatsapp && (
              <a
                href={getWhatsAppLink(
                  siteConfig.whatsapp,
                  propertyTitle,
                  propertyReference
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Mobile fixed bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sable/50 bg-blanc-casse/95 p-3 backdrop-blur-md dark:border-marine/50 dark:bg-nuit/95 lg:hidden">
        <div className="mx-auto flex max-w-lg gap-3">
          {hasPhone && (
            <a
              href={`tel:${siteConfig.phone}`}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-ocean font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
            >
              <Phone className="h-5 w-5" />
              Appeler
            </a>
          )}
          {hasWhatsapp && (
            <a
              href={getWhatsAppLink(
                siteConfig.whatsapp,
                propertyTitle,
                propertyReference
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <MessageCircle className="h-5 w-5" />
              WhatsApp
            </a>
          )}
          {!hasPhone && !hasWhatsapp && (
            <p className="flex h-12 flex-1 items-center justify-center text-sm text-marine/60 dark:text-blanc-casse/60">
              Coordonnées bientôt disponibles
            </p>
          )}
        </div>
      </div>
    </>
  );
}
