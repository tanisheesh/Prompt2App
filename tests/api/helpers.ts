import { NextRequest } from 'next/server';

let nextClient = 0;

/** Every request gets its own client address, so tests do not share a limit. */
export function apiRequest(
  path: string,
  body: BodyInit,
  init: { ip?: string; signal?: AbortSignal; headers?: HeadersInit } = {}
): NextRequest {
  nextClient += 1;
  const headers = new Headers(init.headers);
  headers.set('x-forwarded-for', init.ip ?? `test-${nextClient}`);
  return new NextRequest(`http://localhost${path}`, {
    method: 'POST',
    body,
    headers,
    signal: init.signal,
  });
}

export function upstreamError(status: number, message: string): Error {
  return Object.assign(new Error(message), { status });
}

export async function errorOf(res: Response): Promise<string> {
  return ((await res.json()) as { error: string }).error;
}
