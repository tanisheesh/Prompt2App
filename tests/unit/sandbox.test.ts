import { describe, expect, it } from 'vitest';
import {
  buildIsolatedPreviewPage,
  injectSandboxRuntime,
  parseRuntimeErrorMessage,
  SANDBOX_PERMISSIONS,
} from '@/lib/sandbox';

const ID = 'frame-1';
const validMessage = {
  type: 'PROMPT2APP_RUNTIME_ERROR',
  instanceId: ID,
  payload: { message: 'x is not defined', line: 3, column: 7, timestamp: 42 },
};

describe('SANDBOX_PERMISSIONS', () => {
  it('never gives generated code the origin of the site', () => {
    expect(SANDBOX_PERMISSIONS).not.toContain('allow-same-origin');
    expect(SANDBOX_PERMISSIONS).not.toContain('allow-top-navigation');
  });
});

describe('injectSandboxRuntime', () => {
  it('returns an empty string for blank input', () => {
    expect(injectSandboxRuntime('  ')).toBe('');
  });

  it('puts the runtime inside an existing head', () => {
    const html = injectSandboxRuntime('<html><head lang="en"><title>A</title>');
    expect(html).toMatch(/<head lang="en">\n<style data-prompt2app/);
  });

  it('does not mistake <header> for <head>', () => {
    const html = injectSandboxRuntime('<html><body><header>A</header></body>');
    expect(html).toMatch(/^<html>\n<head><style data-prompt2app/);
    expect(html).toContain('<body><header>A</header>');
  });

  it('prepends the runtime to a fragment', () => {
    const html = injectSandboxRuntime('<header>A</header>');
    expect(html.startsWith('<style data-prompt2app')).toBe(true);
    expect(html.endsWith('<header>A</header>')).toBe(true);
  });

  it('does not let the instance id close the script', () => {
    expect(injectSandboxRuntime('<p>A</p>', '</script>')).toContain(
      '"\\u003c/script>"'
    );
  });
});

describe('parseRuntimeErrorMessage', () => {
  it('accepts a message of the error bridge', () => {
    expect(parseRuntimeErrorMessage(validMessage, ID)).toEqual(
      validMessage.payload
    );
  });

  it.each([
    ['null', null],
    ['a string', 'PROMPT2APP_RUNTIME_ERROR'],
    ['another type', { ...validMessage, type: 'OTHER' }],
    ['another frame', { ...validMessage, instanceId: 'frame-2' }],
    ['no payload', { ...validMessage, payload: undefined }],
    ['an object message', { ...validMessage, payload: { message: {} } }],
    ['a blank message', { ...validMessage, payload: { message: ' ' } }],
  ])('rejects %s', (_name, data) => {
    expect(parseRuntimeErrorMessage(data, ID)).toBeNull();
  });

  it('bounds the text and drops positions that are not numbers', () => {
    const parsed = parseRuntimeErrorMessage(
      { ...validMessage, payload: { message: 'a'.repeat(9000), line: '3' } },
      ID
    );
    expect(parsed?.message).toHaveLength(500);
    expect(parsed?.line).toBeUndefined();
  });
});

describe('buildIsolatedPreviewPage', () => {
  // Regression: "open in new tab" used to run generated code on the site origin.
  it('only carries generated code as an escaped srcdoc of a sandboxed frame', () => {
    const page = buildIsolatedPreviewPage(
      '<script>window.evil = "1"</script>',
      '"><script>title</script>'
    );
    expect(page).toContain(`sandbox="${SANDBOX_PERMISSIONS}"`);
    expect(page).not.toContain('<script');
    expect(page).toContain('&lt;script&gt;window.evil = &quot;1&quot;');
  });
});
