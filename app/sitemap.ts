import type { MetadataRoute } from 'next';
import { db } from '@/lib/db/client';
import { properties } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { siteConfig } from '@/lib/config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.siteUrl;

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/biens`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/a-propos`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ];

  // Dynamic property pages
  const allProperties = await db
    .select({
      slug: properties.slug,
      updatedAt: properties.updatedAt,
    })
    .from(properties)
    .where(eq(properties.status, 'disponible'))
    .orderBy(desc(properties.createdAt));

  const propertyPages: MetadataRoute.Sitemap = allProperties.map((p) => ({
    url: `${baseUrl}/biens/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticPages, ...propertyPages];
}
