'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Star, StarOff } from 'lucide-react';
import { toggleFeatured } from '@/lib/actions/properties';

interface FeaturedToggleProps {
  propertyId: string;
  isFeatured: boolean;
}

export function FeaturedToggle({ propertyId, isFeatured }: FeaturedToggleProps) {
  const [featured, setFeatured] = useState(isFeatured);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    const result = await toggleFeatured(propertyId);
    if (result.success) {
      setFeatured(result.data?.isFeatured as boolean);
      toast.success(
        result.data?.isFeatured ? 'Mis en vedette' : 'Retiré des vedettes'
      );
    } else {
      toast.error(result.error ?? 'Erreur');
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
        featured
          ? 'text-or hover:bg-or/10'
          : 'text-marine/30 hover:bg-sable/50 hover:text-or dark:text-blanc-casse/30 dark:hover:bg-marine/50'
      }`}
      aria-label={featured ? 'Retirer des vedettes' : 'Mettre en vedette'}
    >
      {featured ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
    </button>
  );
}
