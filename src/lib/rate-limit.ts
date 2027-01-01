export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  /** Upper bound on tracked clients so the map cannot grow without limit. */
  maxKeys?: number;
}

interface WindowState {
  count: number;
  resetAt: number;
}

/**
 * Fixed-window limiter kept in process memory. Each serverless instance counts
 * on its own, so this slows down a single noisy client but is not a global quota.
 */
export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 5_000,
}: RateLimiterOptions) {
  const windows = new Map<string, WindowState>();

  function evict(now: number): void {
    for (const [key, state] of windows) {
      if (state.resetAt <= now) windows.delete(key);
    }
    // Maps iterate in insertion order, so the first key is the oldest window.
    for (const key of windows.keys()) {
      if (windows.size < maxKeys) break;
      windows.delete(key);
    }
  }

  return function check(key: string, now = Date.now()): RateLimitResult {
    const current = windows.get(key);

    if (!current || current.resetAt <= now) {
      windows.delete(key);
      if (windows.size >= maxKeys) evict(now);
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (current.count >= limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
      };
    }

    current.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  };
}

/** Vercel overwrites `x-forwarded-for`, so its first entry is the real client. */
export function getClientKey(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown';
}
