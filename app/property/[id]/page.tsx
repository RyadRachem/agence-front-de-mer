import { redirect } from 'next/navigation';
import { db } from '@/lib/db/client';
import { properties } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyByIdRedirect({ params }: PageProps) {
  const { id } = await params;

  const [property] = await db
    .select({ slug: properties.slug })
    .from(properties)
    .where(eq(properties.id, id))
    .limit(1);

  if (property) {
    redirect(`/biens/${property.slug}`);
  }

  redirect('/biens');
}
