import { readApiError } from './api-client';
import { cleanHtmlOutput } from './html-output';
import { isValidModelId } from './models';
import type { GroqModelId } from './types';

/** Average characters per token, used for the live speed display only. */
const CHARS_PER_TOKEN = 3.8;
const MIN_HTML_LENGTH = 30;

interface StreamGenerationOptions {
  prompt: string;
  model: GroqModelId;
  currentCode?: string;
  signal: AbortSignal;
  onProgress: (html: string, tokensPerSec: number | undefined) => void;
}

export interface GenerationResult {
  html: string;
  model: GroqModelId;
  durationMs: number;
  tokensPerSec: number;
}

function estimateTokensPerSec(chars: number, elapsedSec: number): number {
  return Math.round(chars / CHARS_PER_TOKEN / elapsedSec);
}

export async function streamGeneration({
  prompt,
  model,
  currentCode,
  signal,
  onProgress,
}: StreamGenerationOptions): Promise<GenerationResult> {
  const startTime = performance.now();
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, model, currentCode: currentCode || undefined }),
    signal,
  });

  if (!res.ok) throw new Error(await readApiError(res, 'Generation failed'));
  if (!res.body) throw new Error('Response stream unavailable.');

  const usedModel = res.headers.get('X-Model-Used');
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let raw = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    raw += decoder.decode(value, { stream: true });

    const elapsedSec = (performance.now() - startTime) / 1000;
    onProgress(
      cleanHtmlOutput(raw),
      elapsedSec > 0.25
        ? estimateTokensPerSec(raw.length, elapsedSec)
        : undefined
    );
  }
  raw += decoder.decode();

  const html = cleanHtmlOutput(raw);
  if (html.length < MIN_HTML_LENGTH) {
    throw new Error('AI returned an incomplete HTML file. Try again.');
  }

  const durationMs = Math.round(performance.now() - startTime);
  return {
    html,
    model: isValidModelId(usedModel) ? usedModel : model,
    durationMs,
    tokensPerSec: Math.max(
      1,
      estimateTokensPerSec(raw.length, Math.max(0.1, durationMs / 1000))
    ),
  };
}
