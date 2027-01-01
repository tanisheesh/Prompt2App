import 'server-only';
import { NextResponse } from 'next/server';
import { MissingApiKeyError } from './groq';
import { getClientKey, type RateLimitResult } from './rate-limit';

const MAX_LOGGED_MESSAGE_LENGTH = 500;

export function errorResponse(
  message: string,
  status: number,
  headers?: HeadersInit
): NextResponse {
  return NextResponse.json({ error: message }, { status, headers });
}

/** 499: the client went away, so nobody reads a body. */
export function clientClosedResponse(): Response {
  return new Response(null, { status: 499 });
}

export function rateLimitResponse(
  req: Request,
  check: (key: string) => RateLimitResult
): NextResponse | null {
  const result = check(getClientKey(req.headers));
  if (result.allowed) return null;
  return errorResponse(
    `Too many requests. Please try again in ${result.retryAfterSeconds} seconds.`,
    429,
    { 'Retry-After': String(result.retryAfterSeconds) }
  );
}

function getUpstreamStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null || !('status' in err)) {
    return undefined;
  }
  return typeof err.status === 'number' ? err.status : undefined;
}

/** Logs a bounded, single-line summary under a constant message. */
export function logApiError(route: string, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  console.error('API request failed', {
    route,
    status: getUpstreamStatus(err),
    message: message
      .replace(/[\r\n]+/g, ' ')
      .slice(0, MAX_LOGGED_MESSAGE_LENGTH),
  });
}

const UPSTREAM_MESSAGES: Record<number, string> = {
  413: 'This request is too large for the AI model. Try a shorter prompt or a smaller app.',
  429: 'The AI models are busy right now. Please try again in a minute.',
};

/**
 * Maps a failure to a safe response. Provider messages stay in the server log,
 * because they can contain account details such as the organization id.
 */
export function upstreamErrorResponse(
  route: string,
  err: unknown,
  fallbackMessage: string
): NextResponse {
  logApiError(route, err);
  if (err instanceof MissingApiKeyError) {
    return errorResponse(err.message, 500);
  }
  const status = getUpstreamStatus(err);
  return errorResponse(
    (status !== undefined && UPSTREAM_MESSAGES[status]) || fallbackMessage,
    502
  );
}
