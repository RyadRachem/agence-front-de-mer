import { z } from 'zod';

export const propertyFormSchema = z.object({
  title: z.string().min(5, 'Le titre doit contenir au moins 5 caractères').max(255),
  description: z.string().min(20, 'La description doit contenir au moins 20 caractères'),
  type: z.enum(['appartement', 'villa', 'terrain', 'local', 'autre'], {
    required_error: 'Veuillez sélectionner un type de bien',
  }),
  transactionType: z.enum(['vente', 'location', 'location_saisonniere'], {
    required_error: 'Veuillez sélectionner un type de transaction',
  }),
  price: z.number().int().positive('Le prix doit être supérieur à 0'),
  priceNegotiable: z.boolean().default(false),
  pricePeriod: z.enum(['total', 'mois', 'semaine', 'nuit']).nullable().optional(),
  wilaya: z.string().default('Tizi Ouzou'),
  commune: z.string().min(1, 'Veuillez sélectionner une commune'),
  address: z.string().optional().nullable(),
  surfaceSqm: z.number().int().positive('La surface doit être supérieure à 0'),
  rooms: z.string().nullable().optional(),
  bedrooms: z.number().int().min(0).nullable().optional(),
  bathrooms: z.number().int().min(0).nullable().optional(),
  features: z.array(z.string()).default([]),
  status: z.enum(['disponible', 'vendu', 'loue']).default('disponible'),
  isFeatured: z.boolean().default(false),
}).refine(
  (data) => {
    // pricePeriod rules based on transactionType
    if (data.transactionType === 'vente') return true; // auto set to 'total'
    if (data.transactionType === 'location') return true; // auto set to 'mois'
    if (data.transactionType === 'location_saisonniere') {
      return data.pricePeriod === 'nuit' || data.pricePeriod === 'semaine';
    }
    return true;
  },
  {
    message: 'Veuillez sélectionner une période de prix pour la location saisonnière',
    path: ['pricePeriod'],
  }
);

export type PropertyFormData = z.infer<typeof propertyFormSchema>;

/** Resolve the pricePeriod based on transactionType */
export function resolvePricePeriod(
  transactionType: string,
  pricePeriod?: string | null
): string {
  if (transactionType === 'vente') return 'total';
  if (transactionType === 'location') return 'mois';
  return pricePeriod ?? 'nuit';
}
