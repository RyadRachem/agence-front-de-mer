'use server';

import { db } from '@/lib/db/client';
import { visitRequests } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { verifySession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { rateLimit } from '@/lib/auth/rate-limit';
import { visitRequestSchema } from '@/lib/validations/visit-request';
import type { ActionResult } from './properties';

export async function submitVisitRequest(formData: unknown): Promise<ActionResult> {
  try {
    const headersList = await headers();
    const forwarded = headersList.get('x-forwarded-for');
    const realIp = headersList.get('x-real-ip');
    const ip = forwarded ? forwarded.split(',')[0].trim() : (realIp || '127.0.0.1');

    const limit = rateLimit(`visit_${ip}`);
    if (!limit.success) {
      return {
        success: false,
        error: 'Trop de requêtes. Veuillez patienter avant de réessayer.',
      };
    }

    if (
      typeof formData === 'object' &&
      formData !== null &&
      'website' in formData &&
      Boolean((formData as Record<string, unknown>).website)
    ) {
      return { success: false, error: 'Requête invalide' };
    }

    const parsed = visitRequestSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((issue) => issue.message).join(', '),
      };
    }

    const validData = parsed.data;

    await db.insert(visitRequests).values({
      propertyId: validData.propertyId || null,
      name: validData.name,
      phone: validData.phone,
      message: validData.message || null,
      isRead: false,
    });

    revalidatePath('/admin/demandes');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de l’envoi de votre demande',
    };
  }
}

export async function markAsRead(requestId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    await db
      .update(visitRequests)
      .set({ isRead: true })
      .where(eq(visitRequests.id, requestId));

    revalidatePath('/admin');
    revalidatePath('/admin/demandes');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la mise à jour de la demande',
    };
  }
}

export async function markAsUnread(requestId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    await db
      .update(visitRequests)
      .set({ isRead: false })
      .where(eq(visitRequests.id, requestId));

    revalidatePath('/admin');
    revalidatePath('/admin/demandes');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la mise à jour de la demande',
    };
  }
}

export async function deleteVisitRequest(requestId: string): Promise<ActionResult> {
  try {
    const session = await verifySession();
    if (!session) throw new Error('Non autorisé');

    await db.delete(visitRequests).where(eq(visitRequests.id, requestId));

    revalidatePath('/admin');
    revalidatePath('/admin/demandes');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la suppression de la demande',
    };
  }
}
