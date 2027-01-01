/**
 * Strips `<think>...</think>` reasoning blocks and outer markdown code fences
 * while preserving backticks inside inline JavaScript template literals.
 */
export function cleanHtmlOutput(raw: string): string {
  if (!raw) return '';

  let cleaned = raw;

  // 1. Strip completed <think>...</think> blocks emitted by reasoning models
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '');

  // 2. While streaming inside an unclosed <think> block, wait until HTML starts
  if (/<think>/i.test(cleaned) && !/<\/think>/i.test(cleaned)) {
    const docStart = cleaned.search(/<!DOCTYPE\s+html|<html[\s>]/i);
    if (docStart !== -1) {
      cleaned = cleaned.slice(docStart);
    } else {
      return '';
    }
  }

  cleaned = cleaned.trimStart();

  // 3. Strip leading ```html or ``` fence ONLY if the output starts with a fence
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:html|HTML)?[ \t]*\r?\n?/, '');
  }

  // 4. Slice from <!DOCTYPE html> or <html> if any conversational preamble preceded it
  const doctypeIdx = cleaned.search(/<!DOCTYPE\s+html/i);
  const htmlIdx = cleaned.search(/<html[\s>]/i);

  if (doctypeIdx !== -1) {
    cleaned = cleaned.slice(doctypeIdx);
  } else if (htmlIdx !== -1) {
    cleaned = cleaned.slice(htmlIdx);
  }

  // 5. Trim anything after the final </html> tag (including trailing ``` fences)
  const closeHtmlMatches = [...cleaned.matchAll(/<\/html>/gi)];
  if (closeHtmlMatches.length > 0) {
    const lastMatch = closeHtmlMatches[closeHtmlMatches.length - 1];
    if (lastMatch.index !== undefined) {
      cleaned = cleaned.slice(0, lastMatch.index + 7);
    }
  } else {
    cleaned = cleaned.replace(/\r?\n?```\s*$/, '');
  }

  return cleaned.trim();
}
