'use client';

import { useEffect } from 'react';
import { incrementViews } from '@/lib/actions/properties';

/**
 * Counts a property view from the browser. Running it as a server action
 * (instead of during page rendering) lets it set the cookie that stops the
 * same visitor from being counted again within 30 minutes.
 */
export function ViewTracker({ propertyId }: { propertyId: string }) {
  useEffect(() => {
    incrementViews(propertyId).catch(() => {});
  }, [propertyId]);

  return null;
}
