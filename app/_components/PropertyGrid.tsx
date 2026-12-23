import { PropertyCard } from '@/components/properties/PropertyCard';
import type { PropertyWithCover } from '@/lib/db/queries';

interface PropertyGridProps {
  properties: PropertyWithCover[];
}

export function PropertyGrid({ properties }: PropertyGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      {properties.map((property, index) => (
        <PropertyCard key={property.id} property={property} index={index} />
      ))}
    </div>
  );
}
