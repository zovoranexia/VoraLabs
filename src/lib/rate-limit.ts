/**
 * Small fixed-window, in-memory rate limiter for public form endpoints.
 * It is per server instance — fine for a single container; swap the Map for Redis if you scale horizontally.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

/** Forget a bucket (e.g. after a successful sign-in). */
export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    // Opportunistic cleanup so the map can't grow without bound.
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    return { ok: true, retryAfterSeconds: 0 };
  }
  bucket.count += 1;
  return { ok: bucket.count <= limit, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
}
