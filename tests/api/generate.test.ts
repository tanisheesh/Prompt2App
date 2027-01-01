import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, errorOf, upstreamError } from './helpers';

const create = vi.hoisted(() => vi.fn());
vi.mock('groq-sdk', () => ({
  default: class {
    chat = { completions: { create } };
  },
}));

const { POST } = await import('@/app/api/generate/route');

function fakeStream(parts: string[], failAfter?: Error) {
  return {
    controller: new AbortController(),
    async *[Symbol.asyncIterator]() {
      for (const content of parts) yield { choices: [{ delta: { content } }] };
      if (failAfter) throw failAfter;
    },
  };
}

function send(body: unknown, init?: Parameters<typeof apiRequest>[2]) {
  return POST(apiRequest('/api/generate', JSON.stringify(body), init));
}

beforeEach(() => {
  create.mockReset();
  vi.stubEnv('GROQ_API_KEY', 'test-key');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('POST /api/generate', () => {
  it('200: streams the document and names the model', async () => {
    create.mockResolvedValue(fakeStream(['<html>', '</html>']));
    const res = await send({ prompt: 'todo app', model: 'qwen/qwen3.8-27b' });
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Model-Used')).toBe('qwen/qwen3.8-27b');
    expect(await res.text()).toBe('<html></html>');
  });

  it('200: falls back to the next model', async () => {
    create
      .mockRejectedValueOnce(upstreamError(429, 'rate limited'))
      .mockResolvedValue(fakeStream(['ok']));
    const res = await send({ prompt: 'todo app' });
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Model-Used')).not.toBe('openai/gpt-oss-120b');
  });

  // Regression for CodeQL js/log-injection and js/tainted-format-string.
  it('never logs the requested model or uses it as a format string', async () => {
    create.mockRejectedValue(upstreamError(500, 'line one\nline two'));
    await send({ prompt: 'todo app', model: '%s\nFAKE LOG' });
    const calls = vi.mocked(console.error).mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    for (const [message, details] of calls) {
      expect(message).toBe('API request failed');
      expect(JSON.stringify(details)).not.toContain('FAKE LOG');
      expect((details as { message: string }).message).toBe(
        'line one line two'
      );
    }
  });

  it.each([
    ['a short prompt', { prompt: ' a ' }],
    ['a long prompt', { prompt: 'a'.repeat(12_001) }],
    ['large code', { prompt: 'edit', currentCode: 'a'.repeat(250_001) }],
    ['no prompt', {}],
  ])('400: rejects %s', async (_name, body) => {
    expect((await send(body)).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it('400: rejects invalid JSON', async () => {
    const res = await POST(apiRequest('/api/generate', '{'));
    expect(res.status).toBe(400);
  });

  it('429: limits one client', async () => {
    create.mockImplementation(async () => fakeStream(['ok']));
    for (let i = 0; i < 10; i += 1) {
      const res = await send({ prompt: 'todo app' }, { ip: 'noisy' });
      expect(res.status).toBe(200);
    }
    const blocked = await send({ prompt: 'todo app' }, { ip: 'noisy' });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('499: stops when the client is gone', async () => {
    const controller = new AbortController();
    create.mockImplementation(async () => {
      controller.abort();
      throw new Error('aborted');
    });
    const res = await send(
      { prompt: 'todo app' },
      { signal: controller.signal }
    );
    expect(res.status).toBe(499);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('500: explains a missing API key', async () => {
    vi.stubEnv('GROQ_API_KEY', '');
    const res = await send({ prompt: 'todo app' });
    expect(res.status).toBe(500);
    expect(await errorOf(res)).toContain('GROQ_API_KEY');
  });

  it('502: hides provider details', async () => {
    create.mockRejectedValue(upstreamError(401, 'org_secret123 is invalid'));
    const res = await send({ prompt: 'todo app' });
    expect(res.status).toBe(502);
    expect(await errorOf(res)).not.toContain('org_secret123');
    expect(create).toHaveBeenCalledTimes(3);
  });

  it('breaks the response when the stream fails midway', async () => {
    create.mockResolvedValue(fakeStream(['<html>'], new Error('lost')));
    const res = await send({ prompt: 'todo app' });
    await expect(res.text()).rejects.toThrow('lost');
  });

  it('aborts the provider when the reader cancels', async () => {
    const stream = fakeStream(['a', 'b']);
    create.mockResolvedValue(stream);
    const res = await send({ prompt: 'todo app' });
    await res.body?.cancel();
    expect(stream.controller.signal.aborted).toBe(true);
  });
});
