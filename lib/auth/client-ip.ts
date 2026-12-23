/**
 * The visitor's IP address, for rate limiting.
 *
 * Netlify puts the real address in `x-nf-client-connection-ip` and
 * overwrites anything the visitor sends under that name. The first entry
 * of `x-forwarded-for` is NOT safe to trust: a visitor can write any value
 * there, and a fresh value on every request would get around the limit.
 */
export function clientIp(headers: Headers): string {
  const netlify = headers.get('x-nf-client-connection-ip')?.trim();
  if (netlify) return netlify;

  // Elsewhere (local dev, other hosts): the entry added by the closest
  // proxy is the last one, the only one a visitor can't choose.
  const forwarded = headers.get('x-forwarded-for');
  const last = forwarded?.split(',').pop()?.trim();
  return last || headers.get('x-real-ip')?.trim() || 'unknown';
}
