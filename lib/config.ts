export const siteConfig = {
  name: 'Front de Mer Immobilier',
  slogan: 'Votre bien face à la mer',
  description:
    'Agence immobilière à Azeffoun, Tizi Ouzou. Vente, location et location saisonnière de biens immobiliers face à la mer.',
  address: "Boulevard d'Azeffoun, Azeffoun, Tizi Ouzou",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  phone: process.env.NEXT_PUBLIC_PHONE ?? '',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? '',
  email: process.env.NEXT_PUBLIC_EMAIL ?? '',
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? '',
} as const;
