import { type NextRequest, NextResponse } from 'next/server';
import {
  clientClosedResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
  upstreamErrorResponse,
} from '@/lib/api-responses';
import { getGroqClient } from '@/lib/groq';
import { SYSTEM_PROMPT_ENHANCE } from '@/lib/prompts';
import { createRateLimiter } from '@/lib/rate-limit';
import { EnhanceRequestSchema } from '@/lib/schemas';
import type { GroqModelId } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 30;

const ROUTE = '/api/enhance';
const FAILURE_MESSAGE = 'Failed to enhance prompt. Please try again.';
const checkRateLimit = createRateLimiter({ limit: 20, windowMs: 60_000 });

const ENHANCE_MODELS: readonly GroqModelId[] = [
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
];

function cleanEnhancedPrompt(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim()
    .replace(/^```\w*\s*|\s*```$/g, '')
    .replace(/^["']|["']$/g, '')
    .trim();
}

export async function POST(req: NextRequest) {
  const limited = rateLimitResponse(req, checkRateLimit);
  if (limited) return limited;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const parsed = EnhanceRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? 'Invalid request payload.',
      400
    );
  }

  let lastError: unknown = new Error('Every model returned an empty prompt.');
  try {
    const groq = getGroqClient();

    for (const model of ENHANCE_MODELS) {
      try {
        const completion = await groq.chat.completions.create(
          {
            model,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT_ENHANCE },
              { role: 'user', content: parsed.data.prompt },
            ],
            temperature: 0.45,
            max_completion_tokens: 600,
          },
          { signal: req.signal }
        );

        const enhancedPrompt = cleanEnhancedPrompt(
          completion.choices?.[0]?.message?.content ?? ''
        );
        if (enhancedPrompt) return NextResponse.json({ enhancedPrompt });
      } catch (err) {
        if (req.signal.aborted) return clientClosedResponse();
        logApiError(ROUTE, err);
        lastError = err;
      }
    }
  } catch (err) {
    lastError = err;
  }

  return upstreamErrorResponse(ROUTE, lastError, FAILURE_MESSAGE);
}
