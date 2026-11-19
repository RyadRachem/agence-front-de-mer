import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { getPropertyById } from '@/lib/db/queries';
import { PropertyForm } from '../../PropertyForm';
import type { UploadedImage } from '../../ImageUploader';

export const metadata: Metadata = { title: 'Modifier le bien' };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPropertyPage({ params }: PageProps) {
  const { id } = await params;
  const property = await getPropertyById(id);

  if (!property) notFound();

  const existingImages: UploadedImage[] = (property.images ?? [])
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((img) => ({
      id: img.id,
      url: img.imageUrl,
      publicId: img.publicId,
      isCover: img.isCover,
      displayOrder: img.displayOrder,
    }));

  const defaultValues = {
    title: property.title,
    description: property.description,
    type: property.type as 'appartement' | 'villa' | 'terrain' | 'local' | 'autre',
    transactionType: property.transactionType as 'vente' | 'location' | 'location_saisonniere',
    price: property.price,
    priceNegotiable: property.priceNegotiable,
    pricePeriod: property.pricePeriod as 'total' | 'mois' | 'semaine' | 'nuit' | null,
    wilaya: property.wilaya,
    commune: property.commune,
    address: property.address ?? '',
    surfaceSqm: property.surfaceSqm,
    rooms: property.rooms ?? null,
    bedrooms: property.bedrooms ?? null,
    bathrooms: property.bathrooms ?? null,
    features: (property.features ?? []) as string[],
    status: property.status as 'disponible' | 'vendu' | 'loue',
    isFeatured: property.isFeatured,
  };

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/admin/biens"
          className="inline-flex items-center gap-1 text-sm text-marine/60 hover:text-marine dark:text-blanc-casse/60 dark:hover:text-blanc-casse"
        >
          <ChevronLeft className="h-4 w-4" />
          Retour aux biens
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
          Modifier : {property.title}
        </h1>
        <p className="mt-1 text-sm text-marine/50 dark:text-blanc-casse/50">
          {property.reference}
        </p>
      </div>

      <PropertyForm
        mode="edit"
        propertyId={property.id}
        defaultValues={defaultValues}
        existingImages={existingImages}
      />
    </div>
  );
}
