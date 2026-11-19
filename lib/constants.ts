export const PROPERTY_FEATURES = [
  'Vue sur mer',
  'Accès direct plage',
  'Garage',
  'Parking',
  'Ascenseur',
  'Jardin',
  'Piscine',
  'Terrasse/Balcon',
  'Climatisation',
  'Chauffage central',
  'Cuisine équipée',
  'Meublé',
  'Électricité',
  'Eau courante',
  'Gaz de ville',
  'Bâche à eau',
  'Sécurité / Gardiennage',
] as const;

export const PROPERTY_TYPES = [
  { value: 'appartement', label: 'Appartement' },
  { value: 'villa', label: 'Villa' },
  { value: 'terrain', label: 'Terrain' },
  { value: 'local', label: 'Local' },
  { value: 'autre', label: 'Autre' },
] as const;

export const TRANSACTION_TYPES = [
  { value: 'vente', label: 'Vente' },
  { value: 'location', label: 'Location' },
  { value: 'location_saisonniere', label: 'Location saisonnière' },
] as const;

export const PRICE_PERIODS = [
  { value: 'total', label: 'Total' },
  { value: 'mois', label: '/ mois' },
  { value: 'semaine', label: '/ semaine' },
  { value: 'nuit', label: '/ nuit' },
] as const;

export const PROPERTY_STATUSES = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'vendu', label: 'Vendu' },
  { value: 'loue', label: 'Loué' },
] as const;

export const ROOMS_OPTIONS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6+'] as const;

export const MAX_IMAGES_PER_PROPERTY = 15;
export const ITEMS_PER_PAGE = 12;
