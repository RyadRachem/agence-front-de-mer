export const siteConfig = {
  name: 'Front de Mer Immobilier',
  slogan: 'Votre bien face à la mer',
  description:
    'Agence immobilière à Azeffoun, Tizi Ouzou. Vente, location et location saisonnière de biens immobiliers face à la mer.',
  address: "Boulevard d'Azeffoun, Azeffoun, Tizi Ouzou",
  /** Used for the map on the contact and about pages */
  mapQuery: 'Azeffoun, Tizi Ouzou, Algérie',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  phone: process.env.NEXT_PUBLIC_PHONE ?? '',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? '',
  email: process.env.NEXT_PUBLIC_EMAIL || 'hakimrachem71@gmail.com',
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? '',
} as const;

/**
 * Photos of the Kabylie coast (Béjaïa), free under the Unsplash License.
 * Replace with the agency's own photos of Azeffoun when available.
 */
export const siteImages = {
  hero: 'https://images.unsplash.com/photo-1535585538107-e457d37fbde5',
  about: 'https://images.unsplash.com/photo-1645631709148-f39cadff1db0',
} as const;
