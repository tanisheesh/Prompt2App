import type { NextRequest } from 'next/server';
import type Groq from 'groq-sdk';
import type { Stream } from 'groq-sdk/lib/streaming';
import type { ChatCompletionChunk } from 'groq-sdk/resources/chat/completions';
import {
  clientClosedResponse,
  errorResponse,
  logApiError,
  rateLimitResponse,
  upstreamErrorResponse,
} from '@/lib/api-responses';
import { getGroqClient } from '@/lib/groq';
import { FALLBACK_MODELS, getModelConfig } from '@/lib/models';
import { buildGenerationMessages } from '@/lib/prompts';
import { createRateLimiter } from '@/lib/rate-limit';
import { GenerateRequestSchema } from '@/lib/schemas';
import type { GroqModelId } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const ROUTE = '/api/generate';
const FAILURE_MESSAGE = 'Could not reach the AI service. Please try again.';
const checkRateLimit = createRateLimiter({ limit: 10, windowMs: 60_000 });

interface OpenedStream {
  stream: Stream<ChatCompletionChunk>;
  model: GroqModelId;
}

async function openStreamWithFallback(
  groq: Groq,
  candidates: GroqModelId[],
  messages: ReturnType<typeof buildGenerationMessages>,
  signal: AbortSignal
): Promise<OpenedStream> {
  let lastError: unknown = new Error('No model was available.');

  for (const model of candidates) {
    signal.throwIfAborted();
    try {
      const stream = await groq.chat.completions.create(
        {
          model,
          messages,
          temperature: 0.3,
          max_completion_tokens: getModelConfig(model).maxCompletionTokens,
          stream: true,
        },
        { signal }
      );
      return { stream, model };
    } catch (err) {
      signal.throwIfAborted();
      logApiError(ROUTE, err);
      lastError = err;
    }
  }

  throw lastError;
}

function toTextStream(
  stream: Stream<ChatCompletionChunk>,
  signal: AbortSignal
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const onAbort = () => stream.controller.abort();
      signal.addEventListener('abort', onAbort, { once: true });

      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) controller.enqueue(encoder.encode(delta));
        }
        if (!cancelled) controller.close();
      } catch (err) {
        if (!signal.aborted && !cancelled) logApiError(ROUTE, err);
        controller.error(err);
      } finally {
        signal.removeEventListener('abort', onAbort);
      }
    },
    cancel() {
      cancelled = true;
      stream.controller.abort();
    },
  });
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

  const parsed = GenerateRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? 'Invalid request payload.',
      400
    );
  }

  const { prompt, currentCode, model } = parsed.data;
  // Take the id from the catalog, so request input never reaches logs or headers.
  const requestedModel = getModelConfig(model).id;
  const candidates = [
    requestedModel,
    ...FALLBACK_MODELS.filter((m) => m !== requestedModel),
  ];

  try {
    const opened = await openStreamWithFallback(
      getGroqClient(),
      candidates,
      buildGenerationMessages(prompt, currentCode),
      req.signal
    );

    return new Response(toTextStream(opened.stream, req.signal), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Content-Type-Options': 'nosniff',
        'X-Model-Used': opened.model,
      },
    });
  } catch (err) {
    if (req.signal.aborted) return clientClosedResponse();
    return upstreamErrorResponse(ROUTE, err, FAILURE_MESSAGE);
  }
}
