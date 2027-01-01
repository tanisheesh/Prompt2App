import { describe, expect, it } from 'vitest';
import { readApiError, readStringField } from '@/lib/api-client';
import { toHtmlFilename } from '@/lib/html-export';
import { DEFAULT_MODEL_ID, getModelConfig, isValidModelId } from '@/lib/models';
import { buildGenerationMessages } from '@/lib/prompts';

describe('readApiError', () => {
  it('prefers the message of the API', async () => {
    const res = Response.json({ error: 'Too long.' }, { status: 400 });
    expect(await readApiError(res, 'Failed')).toBe('Too long.');
  });

  it('falls back for HTML bodies and unexpected JSON', async () => {
    const html = new Response('<h1>413</h1>', { status: 413 });
    expect(await readApiError(html, 'Failed')).toBe('Failed (HTTP 413)');
    expect(await readApiError(Response.json(null), 'Failed')).toBe('Failed');
  });
});

describe('readStringField', () => {
  it('returns an empty string for anything that is not a string', async () => {
    expect(await readStringField(Response.json({ text: 'hi' }), 'text')).toBe(
      'hi'
    );
    expect(await readStringField(Response.json({ text: 1 }), 'text')).toBe('');
    expect(await readStringField(Response.json(null), 'text')).toBe('');
  });
});

describe('toHtmlFilename', () => {
  it('builds a safe name with the version', () => {
    expect(toHtmlFilename('My App: 2!', 3)).toBe('my-app-2-v3.html');
    expect(toHtmlFilename('???')).toBe('app.html');
  });
});

describe('model catalog', () => {
  it('falls back to the default for unknown ids', () => {
    expect(isValidModelId('evil\nid')).toBe(false);
    expect(getModelConfig('evil\nid').id).toBe(DEFAULT_MODEL_ID);
    expect(getModelConfig('openai/gpt-oss-20b').maxCompletionTokens).toBe(
      32_768
    );
  });
});

describe('buildGenerationMessages', () => {
  it('keeps user text out of the system message', () => {
    const [system, user] = buildGenerationMessages('USER TEXT');
    expect(system.content).not.toContain('USER TEXT');
    expect(user.content).toContain('USER TEXT');
  });

  it('uses the refine rules only when there is code', () => {
    const fresh = buildGenerationMessages('x', '  ');
    const refine = buildGenerationMessages('x', '<html></html>');
    expect(refine[0].content).not.toBe(fresh[0].content);
    expect(refine[1].content).toContain('<html></html>');
  });
});
