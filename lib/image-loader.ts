import type { ImageLoaderProps } from 'next/image';

/**
 * Builds image URLs for next/image.
 *
 * Property photos live on Cloudinary and the large site photos on Unsplash.
 * Both are image CDNs that can resize and convert on their own servers, close
 * to the visitor. Asking them directly is much faster on a first visit than
 * sending every photo through the site's own optimizer, which has to download
 * the original and resize it before answering.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith('https://res.cloudinary.com/')) {
    const marker = '/image/upload/';
    const at = src.indexOf(marker);
    if (at !== -1) {
      const start = at + marker.length;
      // f_auto: best format for the browser (AVIF / WebP), q_auto: smart quality,
      // c_limit: never upscale beyond the original
      const transform = `f_auto,${quality ? `q_${quality}` : 'q_auto'},c_limit,w_${width}`;
      return `${src.slice(0, start)}${transform}/${src.slice(start)}`;
    }
  }

  if (src.startsWith('https://images.unsplash.com/')) {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    url.searchParams.set('q', String(quality ?? 70));
    url.searchParams.set('auto', 'format');
    url.searchParams.set('fit', 'max');
    return url.toString();
  }

  // Files from /public are served as they are
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
