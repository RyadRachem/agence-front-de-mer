'use server';

import { db } from '@/lib/db/client';
import { propertyImages } from '@/lib/db/schema';
import { eq, and, asc } from 'drizzle-orm';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { deleteCloudinaryImage } from '@/lib/cloudinary';
import type { ActionResult } from './properties';

export async function savePropertyImage(data: {
  propertyId: string;
  imageUrl: string;
  publicId: string;
  displayOrder: number;
}): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    const existingImages = await db
      .select({ id: propertyImages.id })
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, data.propertyId));

    const isCover = existingImages.length === 0;

    const [inserted] = await db
      .insert(propertyImages)
      .values({
        propertyId: data.propertyId,
        imageUrl: data.imageUrl,
        publicId: data.publicId,
        displayOrder: data.displayOrder,
        isCover,
      })
      .returning({ id: propertyImages.id });

    revalidatePath('/admin');

    return {
      success: true,
      data: { imageId: inserted.id },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de l’enregistrement de l’image',
    };
  }
}

export async function deletePropertyImage(imageId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    const [image] = await db
      .select()
      .from(propertyImages)
      .where(eq(propertyImages.id, imageId))
      .limit(1);

    if (!image) {
      return { success: false, error: 'Image introuvable' };
    }

    if (image.publicId) {
      await deleteCloudinaryImage(image.publicId);
    }

    await db.delete(propertyImages).where(eq(propertyImages.id, imageId));

    if (image.isCover) {
      const [firstRemaining] = await db
        .select()
        .from(propertyImages)
        .where(eq(propertyImages.propertyId, image.propertyId))
        .orderBy(asc(propertyImages.displayOrder))
        .limit(1);

      if (firstRemaining) {
        await db
          .update(propertyImages)
          .set({ isCover: true })
          .where(eq(propertyImages.id, firstRemaining.id));
      }
    }

    revalidatePath('/admin');
    revalidatePath('/biens');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la suppression de l’image',
    };
  }
}

export async function reorderPropertyImages(
  propertyId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    for (let i = 0; i < orderedIds.length; i++) {
      await db
        .update(propertyImages)
        .set({ displayOrder: i })
        .where(
          and(
            eq(propertyImages.id, orderedIds[i]),
            eq(propertyImages.propertyId, propertyId)
          )
        );
    }

    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la réorganisation des images',
    };
  }
}

export async function setCoverImage(
  propertyId: string,
  imageId: string
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    await db
      .update(propertyImages)
      .set({ isCover: false })
      .where(eq(propertyImages.propertyId, propertyId));

    await db
      .update(propertyImages)
      .set({ isCover: true })
      .where(
        and(
          eq(propertyImages.id, imageId),
          eq(propertyImages.propertyId, propertyId)
        )
      );

    revalidatePath('/admin');
    revalidatePath('/biens');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la définition de l’image principale',
    };
  }
}
