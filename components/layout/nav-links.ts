export const navLinks = [
  { href: '/', label: 'Accueil' },
  { href: '/biens', label: 'Nos biens' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
] as const;

export function isActiveLink(href: string, pathname: string): boolean {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}
