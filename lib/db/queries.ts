import { eq, and, or, gte, lte, desc, asc, sql, ilike, count, ne, inArray, SQL } from 'drizzle-orm';
import { db } from './client';
import { properties, propertyImages, visitRequests, type Property, type PropertyImage, type VisitRequest } from './schema';
import { ITEMS_PER_PAGE } from '@/lib/constants';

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

  if (filters.status) {
    conditions.push(eq(properties.status, filters.status as any));
  } else if (!filters.includeNonAvailable) {
    conditions.push(eq(properties.status, 'disponible'));
  }

  if (filters.type) {
    conditions.push(eq(properties.type, filters.type as any));
  }

  if (filters.transactionType) {
    conditions.push(eq(properties.transactionType, filters.transactionType as any));
  }

  if (filters.commune) {
    conditions.push(eq(properties.commune, filters.commune));
  }

  if (filters.priceMin !== undefined) {
    conditions.push(gte(properties.price, filters.priceMin));
  }

  if (filters.priceMax !== undefined) {
    conditions.push(lte(properties.price, filters.priceMax));
  }

  if (filters.surfaceMin !== undefined) {
    conditions.push(gte(properties.surfaceSqm, filters.surfaceMin));
  }

  if (filters.surfaceMax !== undefined) {
    conditions.push(lte(properties.surfaceSqm, filters.surfaceMax));
  }

  if (filters.bedrooms !== undefined) {
    conditions.push(gte(properties.bedrooms, filters.bedrooms));
  }

  if (filters.isFeatured !== undefined) {
    conditions.push(eq(properties.isFeatured, filters.isFeatured));
  }

  if (filters.keyword && filters.keyword.trim().length > 0) {
    const term = `%${filters.keyword.trim()}%`;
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

  const page = Math.max(1, pagination.page || 1);
  const limit = pagination.limit ?? ITEMS_PER_PAGE;
  const offset = (page - 1) * limit;

  const countQuery = db.select({ value: count() }).from(properties);
  const countResult = whereClause ? await countQuery.where(whereClause) : await countQuery;
  const total = Number(countResult[0]?.value ?? 0);

  const results = await db.query.properties.findMany({
    where: whereClause,
    orderBy: orderByClause,
    limit,
    offset,
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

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

export async function getPropertyBySlug(
  slug: string
): Promise<PropertyWithImages | null> {
  const result = await db.query.properties.findFirst({
    where: eq(properties.slug, slug),
    with: {
      images: {
        orderBy: [asc(propertyImages.displayOrder)],
      },
    },
  });

  return result ?? null;
}

export async function getPropertyById(
  id: string
): Promise<PropertyWithImages | null> {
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

export async function getNextReferenceNumber(): Promise<number> {
  const [{ value }] = await db.select({ value: count() }).from(properties);
  return Number(value ?? 0) + 1;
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
  const page = Math.max(1, options.page ?? 1);
  const limit = options.limit ?? ITEMS_PER_PAGE;
  const offset = (page - 1) * limit;

  const whereClause =
    options.isRead !== undefined
      ? eq(visitRequests.isRead, options.isRead)
      : undefined;

  const countQuery = db.select({ value: count() }).from(visitRequests);
  const countResult = whereClause
    ? await countQuery.where(whereClause)
    : await countQuery;
  const total = Number(countResult[0]?.value ?? 0);

  const requests = await db.query.visitRequests.findMany({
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
  });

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
