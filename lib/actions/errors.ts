/**
 * Shared helpers for the server actions. This file has no 'use server'
 * directive on purpose: it exports plain functions and a class, which a
 * 'use server' file is not allowed to do.
 */

/** An error whose message is meant for the person using the site. */
export class UserError extends Error {}

export const UNAUTHORIZED = 'Non autorisé';

/**
 * Turns a caught error into a message that is safe to send to the browser.
 * Database and library errors can contain table names, SQL or internal
 * details: those are logged on the server and replaced by `fallback`.
 */
export function publicError(error: unknown, fallback: string): string {
  if (error instanceof UserError) return error.message;
  console.error(fallback, error);
  return fallback;
}

/** True for a Postgres unique-constraint violation (code 23505). */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; current && depth < 5; depth++) {
    if (typeof current === 'object' && 'code' in current && current.code === '23505') {
      return true;
    }
    current = typeof current === 'object' && 'cause' in current ? current.cause : undefined;
  }
  return false;
}

/** Only images uploaded to this site's Cloudinary account are accepted. */
export function isAllowedImage(url: string, publicId: string): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const prefix = cloudName
    ? `https://res.cloudinary.com/${cloudName}/image/upload/`
    : 'https://res.cloudinary.com/';
  return (
    typeof url === 'string' &&
    typeof publicId === 'string' &&
    url.length <= 2048 &&
    publicId.length > 0 &&
    publicId.length <= 255 &&
    url.startsWith(prefix)
  );
}
