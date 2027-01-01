import { NextResponse } from 'next/server';
import { isGroqConfigured } from '@/lib/groq';

export const dynamic = 'force-dynamic';

const startedAt = Date.now();

/** Reports whether the server can take requests. It does not call Groq. */
export function GET() {
  const checks = {
    app: 'ok',
    groqApiKey: isGroqConfigured() ? 'ok' : 'error',
  };
  const isHealthy = Object.values(checks).every((state) => state === 'ok');

  return NextResponse.json(
    {
      status: isHealthy ? 'ok' : 'degraded',
      service: 'prompt2app',
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
      checks,
    },
    {
      status: isHealthy ? 200 : 503,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    }
  );
}
