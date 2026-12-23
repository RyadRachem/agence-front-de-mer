import { cache } from 'react';
import { eq, and, or, gte, lte, desc, asc, sql, ilike, count, ne, inArray, SQL } from 'drizzle-orm';
import { db } from './client';
import { properties, propertyImages, visitRequests, type Property, type PropertyImage, type VisitRequest } from './schema';
import { ITEMS_PER_PAGE, PROPERTY_STATUSES, PROPERTY_TYPES, TRANSACTION_TYPES } from '@/lib/constants';

// ── Input guards ──
// Filters come straight from the URL. A value the database can't take
// (an unknown enum, a decimal for an integer column, a number too big)
// would make Postgres throw and the whole page crash, so bad values are
// dropped here instead.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_INT = 2_147_483_647; // Postgres integer
const MAX_PAGE = 10_000;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

function oneOf<T extends string>(
  value: string | undefined,
  options: readonly { value: T }[]
): T | undefined {
  return options.find((option) => option.value === value)?.value;
}

/** A whole number between 0 and max, or undefined. */
function wholeNumber(value: number | undefined, max: number): number | undefined {
  if (value === undefined || !Number.isFinite(value) || value < 0) return undefined;
  return Math.min(Math.floor(value), max);
}

/** Escapes LIKE wildcards so a search for "50%" means the text "50%". */
function likeTerm(keyword: string): string {
  return `%${keyword.slice(0, 100).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

function pageOffset(page: number | undefined, limit: number): { page: number; offset: number } {
  const safePage = Math.min(Math.max(1, Math.floor(Number(page) || 1)), MAX_PAGE);
  return { page: safePage, offset: (safePage - 1) * limit };
}

export interface PropertyFilters {
  type?: string;
  transactionType?: string;
  status?: string;
  commune?: string;
  priceMin?: number;
  priceMax?: number;
  surfaceMin?: number;
  surfaceMax?: number;
  bedrooms?: number;
  keyword?: string;
  isFeatured?: boolean;
  includeNonAvailable?: boolean;
}

export interface PaginationOptions {
  page: number;
  limit?: number;
  sort?: 'recent' | 'price_asc' | 'price_desc' | 'surface';
}

export interface PropertyWithCover extends Property {
  coverImage: PropertyImage | null;
  images: PropertyImage[];
}

export interface PropertyWithImages extends Property {
  images: PropertyImage[];
}

export interface VisitRequestWithProperty extends VisitRequest {
  property: { title: string; reference: string; slug: string } | null;
}

export interface AdminStats {
  total: number;
  available: number;
  soldOrRented: number;
  unreadRequests: number;
}

export async function getProperties(
  filters: PropertyFilters = {},
  pagination: PaginationOptions = { page: 1 }
): Promise<{ properties: PropertyWithCover[]; total: number }> {
  const conditions: SQL[] = [];

  const status = oneOf(filters.status, PROPERTY_STATUSES);
  const type = oneOf(filters.type, PROPERTY_TYPES);
  const transactionType = oneOf(filters.transactionType, TRANSACTION_TYPES);
  const priceMin = wholeNumber(filters.priceMin, Number.MAX_SAFE_INTEGER);
  const priceMax = wholeNumber(filters.priceMax, Number.MAX_SAFE_INTEGER);
  const surfaceMin = wholeNumber(filters.surfaceMin, MAX_INT);
  const surfaceMax = wholeNumber(filters.surfaceMax, MAX_INT);
  const bedrooms = wholeNumber(filters.bedrooms, MAX_INT);
  const commune = filters.commune?.slice(0, 100);

  if (status) {
    conditions.push(eq(properties.status, status));
  } else if (!filters.includeNonAvailable) {
    conditions.push(eq(properties.status, 'disponible'));
  }

  if (type) {
    conditions.push(eq(properties.type, type));
  }

  if (transactionType) {
    conditions.push(eq(properties.transactionType, transactionType));
  }

  if (commune) {
    conditions.push(eq(properties.commune, commune));
  }

  if (priceMin !== undefined) {
    conditions.push(gte(properties.price, priceMin));
  }

  if (priceMax !== undefined) {
    conditions.push(lte(properties.price, priceMax));
  }

  if (surfaceMin !== undefined) {
    conditions.push(gte(properties.surfaceSqm, surfaceMin));
  }

  if (surfaceMax !== undefined) {
    conditions.push(lte(properties.surfaceSqm, surfaceMax));
  }

  if (bedrooms !== undefined) {
    conditions.push(gte(properties.bedrooms, bedrooms));
  }

  if (filters.isFeatured !== undefined) {
    conditions.push(eq(properties.isFeatured, filters.isFeatured));
  }

  if (filters.keyword && filters.keyword.trim().length > 0) {
    const term = likeTerm(filters.keyword.trim());
    const keywordCondition = or(
      ilike(properties.title, term),
      ilike(properties.description, term),
      ilike(properties.reference, term)
    );
    if (keywordCondition) {
      conditions.push(keywordCondition);
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderByClause;
  switch (pagination.sort) {
    case 'price_asc':
      orderByClause = [asc(properties.price)];
      break;
    case 'price_desc':
      orderByClause = [desc(properties.price)];
      break;
    case 'surface':
      orderByClause = [desc(properties.surfaceSqm)];
      break;
    case 'recent':
    default:
      orderByClause = [desc(properties.createdAt)];
      break;
  }

  const limit = pagination.limit ?? ITEMS_PER_PAGE;
  const { offset } = pageOffset(pagination.page, limit);

  // Count and page are independent: run them in parallel (one round trip)
  const [countResult, results] = await Promise.all([
    db.select({ value: count() }).from(properties).where(whereClause),
    db.query.properties.findMany({
      where: whereClause,
      orderBy: orderByClause,
      limit,
      offset,
      with: {
        images: {
          orderBy: [asc(propertyImages.displayOrder)],
        },
      },
    }),
  ]);
  const total = Number(countResult[0]?.value ?? 0);

  const mappedProperties: PropertyWithCover[] = results.map(({ images, ...prop }) => ({
    ...prop,
    coverImage: images.find((image) => image.isCover) ?? images[0] ?? null,
    images,
  }));

  return {
    properties: mappedProperties,
    total,
  };
}

/**
 * Wrapped in React cache: generateMetadata and the page both ask for the
 * same property, and this way the database is queried once per request.
 */
export const getPropertyBySlug = cache(async function getPropertyBySlug(
  slug: string
): Promise<PropertyWithImages | null> {
  if (slug.length > 255) return null;

  const result = await db.query.properties.findFirst({
    where: eq(properties.slug, slug),
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return result ?? null;
});

export async function getPropertyById(
  id: string
): Promise<PropertyWithImages | null> {
  if (!isUuid(id)) return null;

  const result = await db.query.properties.findFirst({
    where: eq(properties.id, id),
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return result ?? null;
}

export async function getFeaturedProperties(
  limit: number = 6
): Promise<PropertyWithCover[]> {
  const results = await db.query.properties.findMany({
    where: and(
      eq(properties.isFeatured, true),
      eq(properties.status, 'disponible')
    ),
    orderBy: [desc(properties.createdAt)],
    limit,
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return results.map(({ images, ...prop }) => ({
    ...prop,
    coverImage: images.find((image) => image.isCover) ?? images[0] ?? null,
    images,
  }));
}

/** Number of available properties per commune, most first. */
export async function getCommuneCounts(): Promise<{ commune: string; total: number }[]> {
  return db
    .select({ commune: properties.commune, total: count() })
    .from(properties)
    .where(eq(properties.status, 'disponible'))
    .groupBy(properties.commune)
    .orderBy(desc(count()), asc(properties.commune));
}

export async function getLatestProperties(
  limit: number = 6
): Promise<PropertyWithCover[]> {
  const results = await db.query.properties.findMany({
    where: eq(properties.status, 'disponible'),
    orderBy: [desc(properties.createdAt)],
    limit,
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return results.map(({ images, ...prop }) => ({
    ...prop,
    coverImage: images.find((image) => image.isCover) ?? images[0] ?? null,
    images,
  }));
}

export async function getSimilarProperties(
  propertyId: string,
  commune: string,
  type: string,
  limit: number = 4
): Promise<PropertyWithCover[]> {
  const results = await db.query.properties.findMany({
    where: and(
      eq(properties.status, 'disponible'),
      ne(properties.id, propertyId),
      or(
        eq(properties.commune, commune),
        eq(properties.type, type as any)
      )
    ),
    orderBy: [desc(properties.createdAt)],
    limit,
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return results.map(({ images, ...prop }) => ({
    ...prop,
    coverImage: images.find((image) => image.isCover) ?? images[0] ?? null,
    images,
  }));
}

export async function getAdminStats(): Promise<AdminStats> {
  const [
    [{ value: total }],
    [{ value: available }],
    [{ value: soldOrRented }],
    [{ value: unreadRequests }],
  ] = await Promise.all([
    db.select({ value: count() }).from(properties),
    db
      .select({ value: count() })
      .from(properties)
      .where(eq(properties.status, 'disponible')),
    db
      .select({ value: count() })
      .from(properties)
      .where(inArray(properties.status, ['vendu', 'loue'])),
    db
      .select({ value: count() })
      .from(visitRequests)
      .where(eq(visitRequests.isRead, false)),
  ]);

  return {
    total: Number(total ?? 0),
    available: Number(available ?? 0),
    soldOrRented: Number(soldOrRented ?? 0),
    unreadRequests: Number(unreadRequests ?? 0),
  };
}

/**
 * Next free reference number: highest existing REF-#### plus one.
 * (Counting rows instead would hand out a number that already exists
 * as soon as one property has been deleted.)
 */
export async function getNextReferenceNumber(): Promise<number> {
  const [row] = await db
    .select({
      value: sql<number | null>`max(cast(substring(${properties.reference} from 5) as integer))`,
    })
    .from(properties)
    .where(sql`${properties.reference} ~ '^REF-[0-9]+$'`);
  return Number(row?.value ?? 0) + 1;
}

export async function incrementPropertyViews(
  propertyId: string
): Promise<void> {
  await db
    .update(properties)
    .set({
      views: sql`${properties.views} + 1`,
    })
    .where(eq(properties.id, propertyId));
}

export async function getVisitRequests(options: {
  page?: number;
  limit?: number;
  isRead?: boolean;
} = {}): Promise<{ requests: VisitRequestWithProperty[]; total: number }> {
  const limit = options.limit ?? ITEMS_PER_PAGE;
  const { offset } = pageOffset(options.page, limit);

  const whereClause =
    options.isRead !== undefined
      ? eq(visitRequests.isRead, options.isRead)
      : undefined;

  const [countResult, requests] = await Promise.all([
    db.select({ value: count() }).from(visitRequests).where(whereClause),
    db.query.visitRequests.findMany({
      where: whereClause,
      orderBy: [desc(visitRequests.createdAt)],
      limit,
      offset,
      with: {
        property: {
          columns: {
            title: true,
            reference: true,
            slug: true,
          },
        },
      },
    }),
  ]);
  const total = Number(countResult[0]?.value ?? 0);

  return {
    requests: requests as VisitRequestWithProperty[],
    total,
  };
}

export async function getUnreadVisitRequestCount(): Promise<number> {
  const [{ value }] = await db
    .select({ value: count() })
    .from(visitRequests)
    .where(eq(visitRequests.isRead, false));
  return Number(value ?? 0);
}
