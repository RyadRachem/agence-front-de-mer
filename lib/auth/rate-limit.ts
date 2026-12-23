interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;
const MAX_KEYS = 10_000;

/**
 * Counts live in this server's memory. On Netlify each running function
 * instance keeps its own counts, so this slows an attacker down rather
 * than stopping one completely.
 */
const store = new Map<string, RateLimitEntry>();

// Expired entries are dropped when the map grows, instead of a timer:
// a setInterval keeps serverless functions busy and is never needed here.
function cleanup(now: number) {
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
  // Still too many (a flood of distinct keys): forget the oldest ones
  for (const key of store.keys()) {
    if (store.size <= MAX_KEYS) break;
    store.delete(key);
  }
}

export function rateLimit(key: string): {
  success: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  if (store.size >= MAX_KEYS) cleanup(now);

  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { success: true, remaining: MAX_ATTEMPTS - 1, resetAt: now + WINDOW_MS };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return { success: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return {
    success: true,
    remaining: MAX_ATTEMPTS - entry.count,
    resetAt: entry.resetAt,
  };
}
