import Link from 'next/link';
import { Phone, Mail, MapPin, Facebook, MessageCircle } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { Logo } from './Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      {/* Wave separator */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 1440 80"
          className="block w-full text-marine dark:text-nuit"
          preserveAspectRatio="none"
        >
          <path
            d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="bg-marine text-blanc-casse dark:bg-nuit">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Brand */}
            <div>
              <Logo className="[&_span]:text-blanc-casse" />
              <p className="mt-3 text-sm text-blanc-casse/60">
                {siteConfig.slogan}
              </p>
              <div className="mt-4 flex items-start gap-2 text-sm text-blanc-casse/60">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{siteConfig.address}</span>
              </div>
            </div>

            {/* Links */}
            <div>
              <h3 className="font-heading text-lg font-semibold">Navigation</h3>
              <nav className="mt-4 flex flex-col gap-2" aria-label="Liens du footer">
                <Link href="/" className="text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse">
                  Accueil
                </Link>
                <Link href="/biens" className="text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse">
                  Nos biens
                </Link>
                <Link href="/a-propos" className="text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse">
                  À propos
                </Link>
                <Link href="/contact" className="text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse">
                  Contact
                </Link>
              </nav>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-heading text-lg font-semibold">Contact</h3>
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-blanc-casse/60">
                  <Phone className="h-4 w-4 shrink-0" />
                  {siteConfig.phone ? (
                    <a href={`tel:${siteConfig.phone}`} className="transition-colors hover:text-blanc-casse">
                      {siteConfig.phone}
                    </a>
                  ) : (
                    <span>Tél : —</span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-blanc-casse/60">
                  <Mail className="h-4 w-4 shrink-0" />
                  {siteConfig.email ? (
                    <a href={`mailto:${siteConfig.email}`} className="transition-colors hover:text-blanc-casse">
                      {siteConfig.email}
                    </a>
                  ) : (
                    <span>Email : —</span>
                  )}
                </div>

                {siteConfig.whatsapp && (
                  <a
                    href={`https://wa.me/${siteConfig.whatsapp.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    WhatsApp
                  </a>
                )}

                {siteConfig.facebookUrl && (
                  <a
                    href={siteConfig.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blanc-casse/60 transition-colors hover:text-blanc-casse"
                  >
                    <Facebook className="h-4 w-4 shrink-0" />
                    Facebook
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-12 border-t border-blanc-casse/10 pt-6 text-center text-sm text-blanc-casse/40">
            © {currentYear} {siteConfig.name}. Tous droits réservés.
          </div>
        </div>
      </div>
    </footer>
  );
}
