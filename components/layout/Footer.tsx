import { MapPin } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { Logo } from './Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-marine text-blanc-casse dark:bg-nuit dark:border-t dark:border-white/5">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <Logo inverted />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-blanc-casse/60">
            {siteConfig.description}
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-blanc-casse/60">
            <MapPin className="h-4 w-4 shrink-0 text-soleil" />
            {siteConfig.address}
          </p>
        </div>

        <div className="mt-8 border-t border-blanc-casse/10 pt-6 text-center text-xs text-blanc-casse/40">
          © {currentYear} {siteConfig.name}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
