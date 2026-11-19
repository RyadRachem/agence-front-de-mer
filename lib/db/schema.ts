import { relations } from 'drizzle-orm';
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  text,
  varchar,
  bigint,
  integer,
  boolean,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core';

export const propertyTypeEnum = pgEnum('property_type', [
  'appartement',
  'villa',
  'terrain',
  'local',
  'autre',
]);

export const transactionTypeEnum = pgEnum('transaction_type', [
  'vente',
  'location',
  'location_saisonniere',
]);

export const pricePeriodEnum = pgEnum('price_period', [
  'total',
  'mois',
  'semaine',
  'nuit',
]);

export const propertyStatusEnum = pgEnum('property_status', [
  'disponible',
  'vendu',
  'loue',
]);

export const admins = pgTable('admins', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const properties = pgTable(
  'properties',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    reference: varchar('reference', { length: 20 }).notNull().unique(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description').notNull(),
    type: propertyTypeEnum('type').notNull(),
    transactionType: transactionTypeEnum('transaction_type').notNull(),
    price: bigint('price', { mode: 'number' }).notNull(),
    priceNegotiable: boolean('price_negotiable').default(false).notNull(),
    pricePeriod: pricePeriodEnum('price_period'),
    wilaya: varchar('wilaya', { length: 100 }).default('Tizi Ouzou').notNull(),
    commune: varchar('commune', { length: 100 }).notNull(),
    address: text('address'),
    surfaceSqm: integer('surface_sqm').notNull(),
    rooms: varchar('rooms', { length: 10 }),
    bedrooms: integer('bedrooms'),
    bathrooms: integer('bathrooms'),
    features: text('features').array(),
    status: propertyStatusEnum('status').default('disponible').notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    views: integer('views').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('properties_type_idx').on(table.type),
    index('properties_transaction_type_idx').on(table.transactionType),
    index('properties_status_idx').on(table.status),
    index('properties_commune_idx').on(table.commune),
    index('properties_price_idx').on(table.price),
    index('properties_is_featured_idx').on(table.isFeatured),
  ]
);

export const propertyImages = pgTable('property_images', {
  id: uuid('id').defaultRandom().primaryKey(),
  propertyId: uuid('property_id')
    .notNull()
    .references(() => properties.id, { onDelete: 'cascade' }),
  imageUrl: text('image_url').notNull(),
  publicId: varchar('public_id', { length: 255 }).notNull(),
  isCover: boolean('is_cover').default(false).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
});

export const visitRequests = pgTable('visit_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  propertyId: uuid('property_id').references(() => properties.id, {
    onDelete: 'set null',
  }),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  message: text('message'),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
export type PropertyImage = typeof propertyImages.$inferSelect;
export type NewPropertyImage = typeof propertyImages.$inferInsert;
export type VisitRequest = typeof visitRequests.$inferSelect;
export type Admin = typeof admins.$inferSelect;

// ── Relations (for Drizzle relational query API) ──

export const propertiesRelations = relations(properties, ({ many }) => ({
  images: many(propertyImages),
  visitRequests: many(visitRequests),
}));

export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, {
    fields: [propertyImages.propertyId],
    references: [properties.id],
  }),
}));

export const visitRequestsRelations = relations(visitRequests, ({ one }) => ({
  property: one(properties, {
    fields: [visitRequests.propertyId],
    references: [properties.id],
  }),
}));

