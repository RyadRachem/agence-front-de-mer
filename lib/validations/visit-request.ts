import { z } from 'zod';

// Algerian phone format: 05/06/07 followed by 8 digits, or +213 followed by 9 digits
const algerianPhoneRegex = /^(0[567]\d{8}|\+213[567]\d{8})$/;

export const visitRequestSchema = z.object({
  propertyId: z.string().uuid('Identifiant de bien invalide'),
  name: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(255),
  phone: z.string()
    .transform((val) => val.replace(/\s+/g, '')) // Remove spaces
    .pipe(
      z.string().regex(
        algerianPhoneRegex,
        'Numéro de téléphone invalide (format : 05/06/07 XX XX XX XX ou +213...)'
      )
    ),
  message: z.string().max(1000).optional().nullable(),
  // Honeypot anti-spam field — must be empty
  website: z.string().max(0, 'Spam détecté').optional().default(''),
});

export type VisitRequestFormData = z.infer<typeof visitRequestSchema>;
