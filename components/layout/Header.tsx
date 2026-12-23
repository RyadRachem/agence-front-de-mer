'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Phone } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { getPhoneHref, getWhatsAppMessageLink } from '@/lib/format';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { MobileTabBar } from './MobileTabBar';
import { navLinks, isActiveLink } from './nav-links';

const WHATSAPP_MESSAGE = 'Bonjour, je vous contacte depuis votre site.';

/** "Contact" is the "Nous contacter" button on desktop, so it isn't repeated here. */
const desktopLinks = navLinks.filter((link) => link.href !== '/contact');

/** Desktop links with a pill that glides to the hovered (or current) page. */
function DesktopNav({ pathname }: { pathname: string }) {
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const activeIndex = desktopLinks.findIndex((link) => isActiveLink(link.href, pathname));
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const [animate, setAnimate] = useState(false);
  const target = hoverIndex ?? activeIndex;

  useLayoutEffect(() => {
    const measure = () => {
      const el = target >= 0 ? linkRefs.current[target] : null;
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [target]);

  // Place the pill without animating on first paint, then let it glide
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <nav
      aria-label="Navigation principale"
      className="relative hidden items-center md:flex"
      onMouseLeave={() => setHoverIndex(null)}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 h-9 -translate-y-1/2 rounded-lg bg-marine/[0.07] dark:bg-white/10 ${
          animate ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]' : ''
        }`}
        style={pill ? { left: pill.left, width: pill.width, opacity: 1 } : { opacity: 0 }}
      />
      {desktopLinks.map((link, index) => {
        const isActive = index === activeIndex;
        return (
          <Link
            key={link.href}
            href={link.href}
            ref={(el) => {
              linkRefs.current[index] = el;
            }}
            onMouseEnter={() => setHoverIndex(index)}
            onFocus={() => setHoverIndex(index)}
            onBlur={() => setHoverIndex(null)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative z-10 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
              isActive
                ? 'text-marine dark:text-white'
                : 'text-marine/55 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-white'
            } ${!pill && isActive ? 'bg-marine/[0.07] dark:bg-white/10' : ''}`}
          >
            {link.label}
            {isActive && (
              <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-soleil" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/*
        Phones: a full-width bar. Desktop: transparent at the top of the page,
        then it shrinks into a floating glass pill once you scroll.
      */}
      <header className="sticky top-0 z-[60] h-16 w-full md:z-40">
        <div
          className={`mx-auto flex h-16 items-center justify-between gap-3 border-b px-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 ${
            scrolled
              ? 'border-sable/70 bg-white/95 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-nuit/95 md:mt-2.5 md:h-12 md:max-w-5xl md:rounded-full md:border md:border-white/70 md:bg-white/85 md:pl-5 md:pr-1.5 md:shadow-[0_12px_40px_-14px_rgba(10,37,64,0.35)] md:ring-1 md:ring-sable/60 md:backdrop-blur-xl md:dark:border-white/10 md:dark:bg-marine/85 md:dark:ring-white/5'
              : 'border-transparent bg-white/90 backdrop-blur-sm dark:bg-nuit/80 md:max-w-7xl md:bg-transparent md:backdrop-blur-none md:dark:bg-transparent lg:px-8'
          }`}
        >
          <Link href="/" aria-label="Accueil" className="flex min-h-11 min-w-0 items-center">
            <Logo />
          </Link>

          <DesktopNav pathname={pathname} />

          <div className="flex shrink-0 items-center gap-1.5">
            <ThemeToggle />

            {siteConfig.phone && (
              <a
                href={getPhoneHref(siteConfig.phone)}
                className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-marine/65 transition-colors hover:bg-marine/[0.06] hover:text-marine dark:text-blanc-casse/70 dark:hover:bg-white/10 dark:hover:text-white lg:inline-flex"
              >
                <Phone className="h-4 w-4" />
                {siteConfig.phone}
              </a>
            )}

            {/* WhatsApp: round green button */}
            {siteConfig.whatsapp && (
              <a
                href={getWhatsAppMessageLink(siteConfig.whatsapp, WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nous écrire sur WhatsApp"
                className="press inline-flex h-11 w-11 items-center justify-center rounded-full bg-green-600 text-white shadow-sm transition-colors hover:bg-green-700 md:h-10 md:w-10"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            )}

            {/* Desktop: contact page */}
            <Link
              href="/contact"
              aria-current={pathname === '/contact' ? 'page' : undefined}
              className="press group hidden h-10 items-center gap-1.5 rounded-full bg-marine pl-4 pr-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ocean aria-[current=page]:bg-ocean dark:bg-white dark:text-marine dark:hover:bg-sable md:inline-flex"
            >
              Nous contacter
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}
