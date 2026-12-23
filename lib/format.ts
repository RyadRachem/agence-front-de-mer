/**
 * Format a price in DZU with thousands separator and optional period.
 * Examples: "18 000 000 DZU", "60 000 DZU / mois", "15 000 DZU / nuit"
 */
export function formatPrice(
  price: number,
  period?: string | null
): string {
  const formatted = new Intl.NumberFormat('fr-FR').format(price);
  const suffix = period && period !== 'total' ? ` / ${period}` : '';
  return `${formatted} DZU${suffix}`;
}

/**
 * Format a date in French locale: "24 oct. 2025" style.
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Format a date with time.
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/**
 * Format phone number for display: 05 XX XX XX XX or +213 XX XX XX XX XX.
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.startsWith('+213')) {
    const local = cleaned.slice(4);
    return `+213 ${local.replace(/(\d{2})(?=\d)/g, '$1 ')}`;
  }
  return cleaned.replace(/(\d{2})(?=\d)/g, '$1 ');
}

/**
 * Format a WhatsApp number for display: "213555000000" → "+213 555 00 00 00".
 */
export function formatWhatsAppNumber(whatsappNumber: string): string {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  if (digits.startsWith('213') && digits.length === 12) {
    const local = digits.slice(3);
    return `+213 ${local.slice(0, 3)} ${local.slice(3, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return formatPhone(digits);
  }
  return digits ? `+${digits}` : '';
}

/**
 * Build a tel: link from a display number ("0555 00 00 00" → "tel:0555000000").
 */
export function getPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/**
 * Generate a WhatsApp link with a free-form pre-filled message.
 */
export function getWhatsAppMessageLink(
  whatsappNumber: string,
  message?: string
): string {
  const number = whatsappNumber.replace(/[^\d]/g, '');
  return message
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${number}`;
}

/**
 * Generate a WhatsApp link with pre-filled message.
 */
export function getWhatsAppLink(
  whatsappNumber: string,
  propertyTitle?: string,
  propertyRef?: string
): string {
  const number = whatsappNumber.replace(/[^\d]/g, '');
  let message = 'Bonjour, je suis intéressé(e) par ';
  if (propertyTitle && propertyRef) {
    message += `le bien "${propertyTitle}" (${propertyRef}).`;
  } else {
    message += 'vos biens immobiliers.';
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate a slug from a title and reference.
 */
export function generateSlug(title: string, reference: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${slug}-${reference.toLowerCase()}`;
}

/**
 * Generate a sequential reference like REF-0001.
 */
export function generateReference(sequenceNumber: number): string {
  return `REF-${String(sequenceNumber).padStart(4, '0')}`;
}
