import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { GET as getHealth } from '@/app/api/health/route';
import { GET as getSpec } from '@/app/api/openapi.json/route';
import { GET as getIndexNowKey } from '@/app/indexnow-key.txt/route';

describe('GET /api/health', () => {
  it('200 when configured, 503 without the key, never the key itself', async () => {
    vi.stubEnv('GROQ_API_KEY', 'gsk_private');
    const ok = getHealth();
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Cache-Control')).toContain('no-store');
    expect(await ok.text()).not.toContain('gsk_private');

    vi.stubEnv('GROQ_API_KEY', '');
    const degraded = getHealth();
    expect(degraded.status).toBe(503);
    expect(await degraded.json()).toMatchObject({
      status: 'degraded',
      checks: { groqApiKey: 'error' },
    });
  });
});

describe('GET /api/openapi.json', () => {
  it('documents routes that exist, with the limits the API enforces', async () => {
    const spec = await getSpec().json();
    for (const path of Object.keys(spec.paths)) {
      expect(existsSync(`src/app${path}/route.ts`), path).toBe(true);
    }
    const { prompt, currentCode } =
      spec.components.schemas.GenerateRequest.properties;
    expect(prompt).toMatchObject({ minLength: 2, maxLength: 12_000 });
    expect(currentCode).toMatchObject({ maxLength: 250_000 });
  });
});

describe('GET /indexnow-key.txt', () => {
  it('404 without a key, otherwise the key', async () => {
    vi.stubEnv('INDEXNOW_KEY', '');
    expect(getIndexNowKey().status).toBe(404);
    vi.stubEnv('INDEXNOW_KEY', 'abc123');
    expect(await getIndexNowKey().text()).toBe('abc123');
  });
});
