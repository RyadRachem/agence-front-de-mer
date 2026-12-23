'use server';

import { db } from '@/lib/db/client';
import { propertyImages } from '@/lib/db/schema';
import { eq, and, asc, sql } from 'drizzle-orm';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { UserError, UNAUTHORIZED, publicError, isAllowedImage } from './errors';
import { deleteCloudinaryImage } from '@/lib/cloudinary';
import type { ActionResult } from './properties';

/** Photos show on the home page, the listings and the detail pages. */
function revalidatePublicPages() {
  revalidatePath('/');
  revalidatePath('/biens');
  revalidatePath('/biens/[slug]', 'page');
}

export async function savePropertyImage(data: {
  propertyId: string;
  imageUrl: string;
  publicId: string;
  displayOrder: number;
}): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    if (!isAllowedImage(data.imageUrl, data.publicId)) {
      throw new UserError('Image invalide. Veuillez la téléverser à nouveau.');
    }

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
    revalidatePublicPages();

    return {
      success: true,
      data: { imageId: inserted.id },
    };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de l’enregistrement de l’image'),
    };
  }
}

export async function deletePropertyImage(imageId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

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
    revalidatePublicPages();

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la suppression de l’image'),
    };
  }
}

export async function reorderPropertyImages(
  propertyId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    // Independent updates: send them together instead of one after another
    await Promise.all(
      orderedIds.map((id, index) =>
        db
          .update(propertyImages)
          .set({ displayOrder: index })
          .where(and(eq(propertyImages.id, id), eq(propertyImages.propertyId, propertyId)))
      )
    );

    revalidatePath('/admin');
    revalidatePublicPages();

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la réorganisation des images'),
    };
  }
}

export async function setCoverImage(
  propertyId: string,
  imageId: string
): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new UserError(UNAUTHORIZED);

    const [chosen] = await db
      .select({ id: propertyImages.id })
      .from(propertyImages)
      .where(and(eq(propertyImages.id, imageId), eq(propertyImages.propertyId, propertyId)))
      .limit(1);
    if (!chosen) throw new UserError('Image introuvable');

    // One statement: the chosen photo becomes the cover, every other one stops being it
    await db
      .update(propertyImages)
      .set({ isCover: sql`${propertyImages.id} = ${imageId}` })
      .where(eq(propertyImages.propertyId, propertyId));

    revalidatePath('/admin');
    revalidatePublicPages();

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: publicError(error, 'Une erreur est survenue lors de la définition de l’image principale'),
    };
  }
}
