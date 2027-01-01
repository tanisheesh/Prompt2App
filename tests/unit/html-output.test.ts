import { describe, expect, it } from 'vitest';
import { cleanHtmlOutput } from '@/lib/html-output';

const DOC = '<!DOCTYPE html><html><body>Hi</body></html>';

describe('cleanHtmlOutput', () => {
  it('returns an empty string for empty input', () => {
    expect(cleanHtmlOutput('')).toBe('');
  });

  it('keeps a clean document as it is', () => {
    expect(cleanHtmlOutput(DOC)).toBe(DOC);
  });

  it('removes fences, preamble and trailing text', () => {
    expect(cleanHtmlOutput(`\`\`\`html\n${DOC}\n\`\`\``)).toBe(DOC);
    expect(cleanHtmlOutput(`Here is your app:\n${DOC}\nEnjoy!`)).toBe(DOC);
  });

  it('removes finished reasoning and waits while it is still open', () => {
    expect(cleanHtmlOutput(`<think>plan</think>${DOC}`)).toBe(DOC);
    expect(cleanHtmlOutput('<think>still planning')).toBe('');
  });

  it('keeps backticks of inline template literals', () => {
    const doc = `<!DOCTYPE html><html><script>const a = \`x \${1}\`;</script></html>`;
    expect(cleanHtmlOutput(doc)).toBe(doc);
  });

  it('keeps a partial document while it is streaming', () => {
    expect(cleanHtmlOutput('```html\n<!DOCTYPE html><html><body>H')).toBe(
      '<!DOCTYPE html><html><body>H'
    );
  });
});
