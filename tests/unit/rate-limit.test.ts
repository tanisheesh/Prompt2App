import { describe, expect, it } from 'vitest';
import { createRateLimiter, getClientKey } from '@/lib/rate-limit';

describe('createRateLimiter', () => {
  it('blocks after the limit and allows again in the next window', () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check('a', 0).allowed).toBe(true);
    expect(check('a', 10).allowed).toBe(true);
    expect(check('a', 20)).toEqual({ allowed: false, retryAfterSeconds: 1 });
    expect(check('b', 20).allowed).toBe(true);
    expect(check('a', 1000).allowed).toBe(true);
  });

  it('forgets the oldest client when the map is full', () => {
    const check = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 2 });
    check('a', 0);
    check('b', 1);
    check('c', 2);
    expect(check('b', 3).allowed).toBe(false);
    expect(check('a', 3).allowed).toBe(true);
  });
});

describe('getClientKey', () => {
  it('uses the first forwarded address, then x-real-ip', () => {
    expect(
      getClientKey(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))
    ).toBe('1.1.1.1');
    expect(getClientKey(new Headers({ 'x-real-ip': '3.3.3.3' }))).toBe(
      '3.3.3.3'
    );
    expect(getClientKey(new Headers())).toBe('unknown');
  });
});
