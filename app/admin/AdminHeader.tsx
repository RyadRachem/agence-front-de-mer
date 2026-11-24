'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ExternalLink, LogOut, LayoutDashboard, Building2, MessageSquare, Menu, X } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

interface AdminHeaderProps {
  logoutAction: () => Promise<void>;
  unreadCount?: number;
}

const adminNav = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
  { href: '/admin/biens', label: 'Biens', icon: Building2 },
  { href: '/admin/demandes', label: 'Demandes', icon: MessageSquare },
];

export function AdminHeader({ logoutAction, unreadCount = 0 }: AdminHeaderProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-sable/50 bg-blanc-casse/95 backdrop-blur-md dark:border-marine/50 dark:bg-nuit/95">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {isLoginPage ? (
          <>
            <Link href="/admin/login" aria-label="Accueil de l'administration">
              <Logo />
            </Link>
            <ThemeToggle />
          </>
        ) : (
          <>
            <div className="flex items-center gap-6">
              <Link
                href="/admin"
                aria-label="Tableau de bord"
                className="min-w-0 max-w-[calc(100vw-5.5rem)] md:max-w-none"
              >
                <Logo className="min-w-0 [&>span]:truncate" />
              </Link>

              <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation admin">
                {adminNav.map((item) => {
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white'
                          : 'text-marine/60 hover:bg-sable/50 hover:text-marine dark:text-blanc-casse/60 dark:hover:bg-marine/50 dark:hover:text-blanc-casse'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                      {item.href === '/admin/demandes' && unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="relative md:hidden">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="admin-mobile-navigation"
                aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-marine transition-colors hover:bg-sable/50 dark:text-blanc-casse dark:hover:bg-marine/50"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              {menuOpen && (
                <nav
                  id="admin-mobile-navigation"
                  aria-label="Navigation admin"
                  className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-sable/50 bg-white p-2 shadow-xl dark:border-marine/50 dark:bg-nuit"
                >
                  {adminNav.map((item) => {
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                          isActive
                            ? 'bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white'
                            : 'text-marine/70 hover:bg-sable/50 dark:text-blanc-casse/70 dark:hover:bg-marine/50'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                        {item.href === '/admin/demandes' && unreadCount > 0 && (
                          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                  <div className="mt-2 border-t border-sable/50 pt-2 dark:border-marine/50">
                    <Link
                      href="/"
                      target="_blank"
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-marine/70 hover:bg-sable/50 dark:text-blanc-casse/70 dark:hover:bg-marine/50"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Voir le site
                    </Link>
                    <div className="flex min-h-11 items-center px-3">
                      <ThemeToggle />
                    </div>
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-marine/70 hover:bg-red-50 hover:text-red-600 dark:text-blanc-casse/70 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                      >
                        <LogOut className="h-4 w-4" />
                        Déconnexion
                      </button>
                    </form>
                  </div>
                </nav>
              )}
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/"
                target="_blank"
                className="flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-marine/70 transition-colors hover:bg-sable/50 hover:text-marine dark:text-blanc-casse/70 dark:hover:bg-marine/50 dark:hover:text-blanc-casse"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Voir le site</span>
              </Link>

              <ThemeToggle />

              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-marine/70 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-blanc-casse/70 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
