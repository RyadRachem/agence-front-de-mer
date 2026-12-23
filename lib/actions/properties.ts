'use server';

import { db } from '@/lib/db/client';
import { properties, propertyImages } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { UserError, UNAUTHORIZED, publicError, isUniqueViolation, isAllowedImage } from './errors';
import { cookies } from 'next/headers';
import { generateSlug, generateReference } from '@/lib/format';
import { deleteCloudinaryImages } from '@/lib/cloudinary';
import { getNextReferenceNumber } from '@/lib/db/queries';
import { propertyFormSchema, resolvePricePeriod } from '@/lib/validations/property';
import type { PropertyFormData } from '@/lib/validations/property';

type PricePeriod = 'total' | 'mois' | 'semaine' | 'nuit';

export type ActionResult = {
  success: boolean;
  error?: string;
  data?: Record<string, unknown>;
};

export async function createProperty(
  formData: PropertyFormData,
  images: { url: string; publicId: string }[] = []
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const parsed = propertyFormSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((issue) => issue.message).join(', '),
      };
    }

    const validData = parsed.data;

    if (images.some((image) => !isAllowedImage(image.url, image.publicId))) {
      throw new UserError('Une des images est invalide. Veuillez la téléverser à nouveau.');
    }

    const pricePeriod = resolvePricePeriod(
      validData.transactionType,
      validData.pricePeriod
    ) as PricePeriod;

    const values = {
      title: validData.title,
      description: validData.description,
      type: validData.type,
      transactionType: validData.transactionType,
      price: validData.price,
      priceNegotiable: validData.priceNegotiable ?? false,
      pricePeriod,
      wilaya: validData.wilaya || 'Tizi Ouzou',
      commune: validData.commune,
      address: validData.address || null,
      surfaceSqm: validData.surfaceSqm,
      rooms: validData.rooms || null,
      bedrooms: validData.bedrooms ?? null,
      bathrooms: validData.bathrooms ?? null,
      features: validData.features ?? [],
      status: validData.status || 'disponible',
      isFeatured: validData.isFeatured ?? false,
    };

    // The reference is the highest existing number plus one. If two
    // properties are saved at the same moment they can pick the same
    // number: the unique constraint rejects the second one, which then
    // tries the next number.
    let newProperty: { id: string; slug: string } | undefined;
    for (let attempt = 0; attempt < 5 && !newProperty; attempt++) {
      const reference = generateReference((await getNextReferenceNumber()) + attempt);
      try {
        [newProperty] = await db
          .insert(properties)
          .values({ ...values, reference, slug: generateSlug(validData.title, reference) })
          .returning({ id: properties.id, slug: properties.slug });
      } catch (error) {
        if (!isUniqueViolation(error) || attempt === 4) throw error;
      }
    }
    if (!newProperty) throw new Error('Could not allocate a property reference');

    if (images.length > 0) {
      const imageRecords = images.map((image, index) => ({
        propertyId: newProperty.id,
        imageUrl: image.url,
        publicId: image.publicId,
        isCover: index === 0,
        displayOrder: index,
      }));

      await db.insert(propertyImages).values(imageRecords);
    }

    revalidatePath('/');
    revalidatePath('/biens');
    revalidatePath(`/biens/${newProperty.slug}`);
    revalidatePath('/admin');
    revalidatePath('/admin/biens');

    return {
      success: true,
      data: {
        propertyId: newProperty.id,
        slug: newProperty.slug,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la création du bien'),
    };
  }
}

export async function updateProperty(
  propertyId: string,
  formData: PropertyFormData
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const parsed = propertyFormSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((issue) => issue.message).join(', '),
      };
    }

    const validData = parsed.data;

    const [existing] = await db
      .select()
      .from(properties)
      .where(eq(properties.id, propertyId))
      .limit(1);

    if (!existing) {
      return { success: false, error: 'Bien introuvable' };
    }

    const pricePeriod = resolvePricePeriod(
      validData.transactionType,
      validData.pricePeriod
    ) as PricePeriod;
    const slug =
      validData.title !== existing.title
        ? generateSlug(validData.title, existing.reference)
        : existing.slug;

    await db
      .update(properties)
      .set({
        title: validData.title,
        slug,
        description: validData.description,
        type: validData.type,
        transactionType: validData.transactionType,
        price: validData.price,
        priceNegotiable: validData.priceNegotiable ?? false,
        pricePeriod,
        wilaya: validData.wilaya || 'Tizi Ouzou',
        commune: validData.commune,
        address: validData.address || null,
        surfaceSqm: validData.surfaceSqm,
        rooms: validData.rooms || null,
        bedrooms: validData.bedrooms ?? null,
        bathrooms: validData.bathrooms ?? null,
        features: validData.features ?? [],
        status: validData.status || existing.status,
        isFeatured: validData.isFeatured !== undefined ? validData.isFeatured : existing.isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(properties.id, propertyId));

    revalidatePath('/');
    revalidatePath('/biens');
    revalidatePath(`/biens/${slug}`);
    if (existing.slug !== slug) {
      revalidatePath(`/biens/${existing.slug}`);
    }
    revalidatePath('/admin');

    return {
      success: true,
      data: { slug },
    };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la mise à jour du bien'),
    };
  }
}

export async function deleteProperty(propertyId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const [property] = await db
      .select({ slug: properties.slug })
      .from(properties)
      .where(eq(properties.id, propertyId))
      .limit(1);

    if (!property) {
      return { success: false, error: 'Bien introuvable' };
    }

    const images = await db
      .select({ publicId: propertyImages.publicId })
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, propertyId));

    const publicIds = images.map((img) => img.publicId).filter(Boolean);

    if (publicIds.length > 0) {
      await deleteCloudinaryImages(publicIds);
    }

    await db.delete(properties).where(eq(properties.id, propertyId));

    revalidatePath('/');
    revalidatePath('/biens');
    revalidatePath(`/biens/${property.slug}`);
    revalidatePath('/admin/biens');
    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la suppression du bien'),
    };
  }
}

export async function toggleFeatured(propertyId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const [property] = await db
      .select({ id: properties.id, isFeatured: properties.isFeatured })
      .from(properties)
      .where(eq(properties.id, propertyId))
      .limit(1);

    if (!property) {
      return { success: false, error: 'Bien introuvable' };
    }

    const updatedFeatured = !property.isFeatured;

    await db
      .update(properties)
      .set({
        isFeatured: updatedFeatured,
        updatedAt: new Date(),
      })
      .where(eq(properties.id, propertyId));

    revalidatePath('/');
    revalidatePath('/biens');
    revalidatePath('/biens/[slug]', 'page');
    revalidatePath('/admin');

    return {
      success: true,
      data: { isFeatured: updatedFeatured },
    };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la modification de la mise en avant'),
    };
  }
}

export async function updatePropertyStatus(
  propertyId: string,
  status: 'disponible' | 'vendu' | 'loue'
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const allowedStatuses: Array<'disponible' | 'vendu' | 'loue'> = ['disponible', 'vendu', 'loue'];
    if (!allowedStatuses.includes(status)) {
      return { success: false, error: 'Statut invalide' };
    }

    const [updated] = await db
      .update(properties)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(properties.id, propertyId))
      .returning({ slug: properties.slug });

    revalidatePath('/');
    revalidatePath('/biens');
    if (updated) revalidatePath(`/biens/${updated.slug}`);
    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors du changement de statut'),
    };
  }
}

export async function incrementViews(propertyId: string): Promise<void> {
  try {
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get('viewed_properties')?.value;
    let viewed: Record<string, number> = {};

    if (cookieValue) {
      try {
        viewed = JSON.parse(cookieValue);
      } catch {
        viewed = {};
      }
    }

    const now = Date.now();
    const lastViewed = viewed[propertyId];
    const THIRTY_MINUTES_MS = 30 * 60 * 1000;

    if (lastViewed && now - lastViewed < THIRTY_MINUTES_MS) {
      return;
    }

    await db
      .update(properties)
      .set({ views: sql`${properties.views} + 1` })
      .where(eq(properties.id, propertyId));

    viewed[propertyId] = now;

    cookieStore.set('viewed_properties', JSON.stringify(viewed), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });
  } catch (error) {
    console.error('Erreur lors de l’incrémentation des vues:', error);
  }
}