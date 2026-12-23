'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, Search, Info, MessageCircle, type LucideIcon } from 'lucide-react';
import { isActiveLink } from './nav-links';

const tabs: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/', label: 'Accueil', icon: House },
  { href: '/biens', label: 'Nos biens', icon: Search },
  { href: '/a-propos', label: 'À propos', icon: Info },
  { href: '/contact', label: 'Contact', icon: MessageCircle },
];

/**
 * Floating app-style navigation at the bottom of the screen (phones only).
 * A pill slides to the active tab; the icon gives a small bounce.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const activeIndex = tabs.findIndex((tab) => isActiveLink(tab.href, pathname));

  return (
    <nav
      data-tab-bar
      aria-label="Navigation principale"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto w-full max-w-[22rem] rounded-full bg-white/80 p-1.5 shadow-[0_14px_36px_-10px_rgba(10,37,64,0.4)] ring-1 ring-black/5 backdrop-blur-xl dark:bg-marine/80 dark:ring-white/10">
        <ul className="relative grid h-12 grid-cols-4">
          {/* Sliding pill behind the active tab */}
          <li
            aria-hidden="true"
            className="tab-slider pointer-events-none absolute inset-y-0 left-0 w-1/4"
            style={{
              transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
              opacity: activeIndex < 0 ? 0 : 1,
            }}
          >
            <span className="block h-full rounded-full bg-marine shadow-md dark:bg-white" />
          </li>

          {tabs.map(({ href, label, icon: Icon }, index) => {
            const active = index === activeIndex;
            return (
              <li key={href} className="relative z-10">
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                  className={`press flex h-full items-center justify-center rounded-full transition-colors duration-300 ${
                    active
                      ? 'text-white dark:text-marine'
                      : 'text-marine/55 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    key={active ? 'on' : 'off'}
                    className={`h-[22px] w-[22px] ${active ? 'tab-bounce' : ''}`}
                    strokeWidth={active ? 2.3 : 1.8}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
