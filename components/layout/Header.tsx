'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { MobileNav } from './MobileNav';

const navLinks = [
  { href: '/', label: 'Accueil' },
  { href: '/biens', label: 'Nos biens' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[60] w-full border-b transition-all duration-300 md:z-40 ${
        scrolled
          ? 'border-sable/70 bg-white/95 shadow-sm backdrop-blur-md dark:border-marine/50 dark:bg-nuit/95'
          : 'border-transparent bg-white/90 backdrop-blur-sm dark:bg-nuit/80'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigation principale">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white'
                    : 'text-marine/70 hover:bg-sable/60 hover:text-marine dark:text-blanc-casse/70 dark:hover:bg-marine/50 dark:hover:text-blanc-casse'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
