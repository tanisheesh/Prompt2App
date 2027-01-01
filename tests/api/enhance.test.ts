import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, errorOf, upstreamError } from './helpers';

const create = vi.hoisted(() => vi.fn());
vi.mock('groq-sdk', () => ({
  default: class {
    chat = { completions: { create } };
  },
}));

const { POST } = await import('@/app/api/enhance/route');

function answer(content: string) {
  return { choices: [{ message: { content } }] };
}

function send(body: unknown, init?: Parameters<typeof apiRequest>[2]) {
  return POST(apiRequest('/api/enhance', JSON.stringify(body), init));
}

beforeEach(() => {
  create.mockReset();
  vi.stubEnv('GROQ_API_KEY', 'test-key');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('POST /api/enhance', () => {
  it('200: returns the prompt without reasoning and quotes', async () => {
    create.mockResolvedValue(answer('<think>hm</think>"A better prompt"'));
    const res = await send({ prompt: 'todo' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ enhancedPrompt: 'A better prompt' });
  });

  it('200: tries the next model after an empty answer', async () => {
    create
      .mockResolvedValueOnce(answer(''))
      .mockResolvedValue(answer('Second model'));
    expect(await (await send({ prompt: 'todo' })).json()).toEqual({
      enhancedPrompt: 'Second model',
    });
  });

  it('400: rejects bad input', async () => {
    expect((await send({ prompt: 'a' })).status).toBe(400);
    expect((await send({ prompt: 'a'.repeat(4001) })).status).toBe(400);
    expect((await POST(apiRequest('/api/enhance', '{'))).status).toBe(400);
  });

  it('499: stops when the client is gone', async () => {
    const controller = new AbortController();
    create.mockImplementation(async () => {
      controller.abort();
      throw new Error('aborted');
    });
    const res = await send({ prompt: 'todo' }, { signal: controller.signal });
    expect(res.status).toBe(499);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('500: explains a missing API key', async () => {
    vi.stubEnv('GROQ_API_KEY', '');
    expect((await send({ prompt: 'todo' })).status).toBe(500);
  });

  it('502: hides provider details', async () => {
    create.mockRejectedValue(upstreamError(429, 'org_secret123 over limit'));
    const res = await send({ prompt: 'todo' });
    expect(res.status).toBe(502);
    expect(await errorOf(res)).not.toContain('org_secret123');
  });
});
