'use client';

import Image, { type ImageProps } from 'next/image';
import imageLoader from '@/lib/image-loader';

/**
 * next/image that asks Cloudinary / Unsplash for the right size directly
 * (see lib/image-loader.ts). Use it for every public photo.
 */
export function CdnImage(props: Omit<ImageProps, 'loader'>) {
  return <Image loader={imageLoader} {...props} />;
}
