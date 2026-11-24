'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const navLinks = [
  { href: '/', label: 'Accueil' },
  { href: '/biens', label: 'Nos biens' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
];

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close nav on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent body scroll when nav is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-marine shadow-sm ring-1 ring-sable/70 transition-colors hover:bg-sable/50 dark:bg-marine dark:text-blanc-casse dark:ring-marine md:hidden"
        aria-label="Ouvrir le menu"
        aria-expanded={isOpen}
        aria-controls="mobile-primary-navigation"
      >
        <Menu className="h-6 w-6" />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[999] bg-black/50 md:hidden"
                onClick={() => setIsOpen(false)}
              >
                <motion.nav
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  onClick={(e) => e.stopPropagation()}
                  id="mobile-primary-navigation"
                  className="absolute right-0 top-0 flex h-full w-4/5 max-w-sm flex-col bg-white p-6 text-marine shadow-2xl dark:bg-nuit dark:text-blanc-casse"
                  aria-label="Navigation mobile"
                >
                  <div className="flex items-center justify-between">
                    <Logo />
                    <button
                      onClick={() => setIsOpen(false)}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-marine transition-colors hover:bg-sable/50 dark:text-blanc-casse dark:hover:bg-marine/50"
                      aria-label="Fermer le menu"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="mt-8 flex flex-col gap-1">
                    {navLinks.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={`rounded-xl px-4 py-3 text-lg font-medium transition-colors ${
                            isActive
                              ? 'bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white'
                              : 'text-marine/80 hover:bg-sable/50 hover:text-marine dark:text-blanc-casse/80 dark:hover:bg-marine/50 dark:hover:text-blanc-casse'
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-sable/50 pt-6 dark:border-marine/50">
                    <ThemeToggle />
                  </div>
                </motion.nav>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
