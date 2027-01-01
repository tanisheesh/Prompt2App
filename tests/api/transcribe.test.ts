import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, upstreamError } from './helpers';

const create = vi.hoisted(() => vi.fn());
vi.mock('groq-sdk', () => ({
  default: class {
    audio = { transcriptions: { create } };
  },
}));

const { POST } = await import('@/app/api/transcribe/route');

function audioForm(bytes: number): FormData {
  const form = new FormData();
  form.append(
    'audio',
    new File([new Uint8Array(bytes)], 'voice.webm', { type: 'audio/webm' })
  );
  return form;
}

beforeEach(() => {
  create.mockReset();
  vi.stubEnv('GROQ_API_KEY', 'test-key');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('POST /api/transcribe', () => {
  it('200: returns the trimmed text', async () => {
    create.mockResolvedValue({ text: ' hello ' });
    const res = await POST(apiRequest('/api/transcribe', audioForm(300)));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ text: 'hello' });
  });

  it('400: rejects a missing, short or text-only upload', async () => {
    const text = new FormData();
    text.append('audio', 'not a file');
    for (const body of [new FormData(), audioForm(299), text]) {
      const res = await POST(apiRequest('/api/transcribe', body));
      expect(res.status).toBe(400);
    }
  });

  it('400: rejects a body that is not form data', async () => {
    const res = await POST(apiRequest('/api/transcribe', 'plain text'));
    expect(res.status).toBe(400);
  });

  it('413: rejects large files, by size and by header', async () => {
    const limit = 15 * 1024 * 1024;
    const bySize = await POST(
      apiRequest('/api/transcribe', audioForm(limit + 1))
    );
    expect(bySize.status).toBe(413);
    const byHeader = await POST(
      apiRequest('/api/transcribe', 'x', {
        headers: { 'content-length': String(limit * 2) },
      })
    );
    expect(byHeader.status).toBe(413);
  });

  it('499: stops when the client is gone', async () => {
    const controller = new AbortController();
    create.mockImplementation(async () => {
      controller.abort();
      throw new Error('aborted');
    });
    const res = await POST(
      apiRequest('/api/transcribe', audioForm(300), {
        signal: controller.signal,
      })
    );
    expect(res.status).toBe(499);
  });

  it('500 and 502: separate configuration from provider failures', async () => {
    create.mockRejectedValue(upstreamError(503, 'down'));
    const down = await POST(apiRequest('/api/transcribe', audioForm(300)));
    expect(down.status).toBe(502);
    vi.stubEnv('GROQ_API_KEY', '');
    const noKey = await POST(apiRequest('/api/transcribe', audioForm(300)));
    expect(noKey.status).toBe(500);
  });
});
