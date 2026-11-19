import { readFileSync } from 'fs';
import { resolve } from 'path';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { properties, propertyImages } from '../lib/db/schema';

function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), '.env');
    const envContent = readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env file not found
  }
}

loadEnv();

const DEMO_PROPERTIES = [
  {
    reference: 'REF-0001',
    slug: 'villa-vue-mer-azeffoun-ref-0001',
    title: 'Villa vue mer à Azeffoun',
    description:
      'Magnifique villa avec vue panoramique sur la mer Méditerranée, située sur les hauteurs d\'Azeffoun. La propriété dispose de grands espaces de vie lumineux, d\'une terrasse avec vue imprenable, d\'un jardin paysager et d\'un accès facile à la plage. Idéale pour une résidence principale ou secondaire face à la mer.',
    type: 'villa' as const,
    transactionType: 'vente' as const,
    price: 38_000_000,
    priceNegotiable: true,
    pricePeriod: 'total' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Azeffoun',
    address: 'Hauteurs d\'Azeffoun',
    surfaceSqm: 280,
    rooms: 'F5',
    bedrooms: 4,
    bathrooms: 3,
    features: [
      'Vue sur mer',
      'Terrasse/Balcon',
      'Jardin',
      'Garage',
      'Climatisation',
      'Cuisine équipée',
      'Électricité',
      'Eau courante',
      'Gaz de ville',
    ],
    status: 'disponible' as const,
    isFeatured: true,
    views: 142,
    image: {
      url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200',
      publicId: 'demo/villa-vue-mer',
    },
  },
  {
    reference: 'REF-0002',
    slug: 'appartement-f3-front-de-mer-tigzirt-ref-0002',
    title: 'Appartement F3 front de mer à Tigzirt',
    description:
      'Superbe appartement F3 en front de mer à Tigzirt, avec balcon face à la Méditerranée. Entièrement rénové avec des matériaux de qualité. Lumineux et aéré, il offre une vue magnifique sur la mer depuis le salon et la chambre principale. Proche de toutes commodités, commerces et restaurants.',
    type: 'appartement' as const,
    transactionType: 'vente' as const,
    price: 18_500_000,
    priceNegotiable: false,
    pricePeriod: 'total' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Tigzirt',
    surfaceSqm: 85,
    rooms: 'F3',
    bedrooms: 2,
    bathrooms: 1,
    features: [
      'Vue sur mer',
      'Terrasse/Balcon',
      'Ascenseur',
      'Climatisation',
      'Meublé',
      'Cuisine équipée',
      'Électricité',
      'Eau courante',
    ],
    status: 'disponible' as const,
    isFeatured: true,
    views: 89,
    image: {
      url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200',
      publicId: 'demo/appart-tigzirt',
    },
  },
  {
    reference: 'REF-0003',
    slug: 'terrain-constructible-akerrou-ref-0003',
    title: 'Terrain constructible à Akerrou',
    description:
      'Terrain constructible de 450 m² avec vue dégagée sur la mer, situé à Akerrou. Parcelle viabilisée (eau, électricité), accès route goudronnée. Emplacement idéal pour construire une villa avec vue mer. Zone calme et résidentielle, à quelques minutes des plages.',
    type: 'terrain' as const,
    transactionType: 'vente' as const,
    price: 7_200_000,
    priceNegotiable: true,
    pricePeriod: 'total' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Akerrou',
    surfaceSqm: 450,
    rooms: null,
    bedrooms: null,
    bathrooms: null,
    features: ['Vue sur mer', 'Électricité', 'Eau courante'],
    status: 'disponible' as const,
    isFeatured: false,
    views: 35,
    image: {
      url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200',
      publicId: 'demo/terrain-akerrou',
    },
  },
  {
    reference: 'REF-0004',
    slug: 'villa-meublee-location-saisonniere-azeffoun-ref-0004',
    title: 'Villa meublée – location saisonnière à Azeffoun',
    description:
      'Belle villa meublée disponible en location saisonnière à Azeffoun. Accès direct à la plage, jardin privatif, barbecue, parking. La villa comprend 3 chambres climatisées, 2 salles de bain, cuisine entièrement équipée et une grande terrasse avec vue sur la mer. Parfaite pour des vacances en famille au bord de la mer.',
    type: 'villa' as const,
    transactionType: 'location_saisonniere' as const,
    price: 18_000,
    priceNegotiable: false,
    pricePeriod: 'nuit' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Azeffoun',
    address: 'Bord de mer',
    surfaceSqm: 200,
    rooms: 'F4',
    bedrooms: 3,
    bathrooms: 2,
    features: [
      'Vue sur mer',
      'Accès direct plage',
      'Terrasse/Balcon',
      'Jardin',
      'Parking',
      'Climatisation',
      'Cuisine équipée',
      'Meublé',
      'Bâche à eau',
      'Électricité',
      'Eau courante',
    ],
    status: 'disponible' as const,
    isFeatured: true,
    views: 210,
    image: {
      url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200',
      publicId: 'demo/villa-saison',
    },
  },
  {
    reference: 'REF-0005',
    slug: 'appartement-f4-location-iflissen-ref-0005',
    title: 'Appartement F4 en location à Iflissen',
    description:
      'Appartement F4 spacieux en location longue durée à Iflissen. Situé au 2ème étage avec ascenseur, il dispose de 3 chambres, un salon lumineux, une cuisine aménagée et un balcon. Proche du centre-ville, des écoles et des transports. Quartier calme et familial.',
    type: 'appartement' as const,
    transactionType: 'location' as const,
    price: 55_000,
    priceNegotiable: true,
    pricePeriod: 'mois' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Iflissen',
    surfaceSqm: 110,
    rooms: 'F4',
    bedrooms: 3,
    bathrooms: 1,
    features: [
      'Ascenseur',
      'Terrasse/Balcon',
      'Chauffage central',
      'Cuisine équipée',
      'Électricité',
      'Eau courante',
      'Gaz de ville',
    ],
    status: 'disponible' as const,
    isFeatured: false,
    views: 67,
    image: {
      url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200',
      publicId: 'demo/appart-iflissen',
    },
  },
  {
    reference: 'REF-0006',
    slug: 'local-commercial-azeffoun-centre-ref-0006',
    title: 'Local commercial – centre d\'Azeffoun',
    description:
      'Local commercial de 75 m² situé sur le boulevard principal d\'Azeffoun. Grande vitrine, excellent passage piéton, idéal pour commerce, bureau ou agence. Le local est en bon état, avec accès eau et électricité. Disponible immédiatement. Actuellement vendu.',
    type: 'local' as const,
    transactionType: 'vente' as const,
    price: 12_000_000,
    priceNegotiable: false,
    pricePeriod: 'total' as const,
    wilaya: 'Tizi Ouzou',
    commune: 'Azeffoun',
    address: 'Boulevard principal',
    surfaceSqm: 75,
    rooms: null,
    bedrooms: null,
    bathrooms: 1,
    features: ['Électricité', 'Eau courante', 'Sécurité / Gardiennage'],
    status: 'vendu' as const,
    isFeatured: false,
    views: 48,
    image: {
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
      publicId: 'demo/local-azeffoun',
    },
  },
];

async function seedDemo() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('❌ DATABASE_URL doit être défini dans .env');
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  console.log('🌱 Insertion de 6 biens démo...\n');

  for (const prop of DEMO_PROPERTIES) {
    const { image, ...propertyData } = prop;

    const [inserted] = await db
      .insert(properties)
      .values(propertyData)
      .returning({ id: properties.id });

    await db.insert(propertyImages).values({
      propertyId: inserted.id,
      imageUrl: image.url,
      publicId: image.publicId,
      isCover: true,
      displayOrder: 0,
    });

    console.log(`  ✅ ${prop.title} (${prop.reference})`);
  }

  console.log('\n🎉 Seed démo terminé : 6 biens avec images insérés.');
  process.exit(0);
}

seedDemo().catch((err) => {
  console.error('❌ Erreur lors du seed démo :', err);
  process.exit(1);
});
