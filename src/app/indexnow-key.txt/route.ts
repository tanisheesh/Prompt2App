export const dynamic = 'force-dynamic';

/** Proves to IndexNow (Bing and others) that we own this host. */
export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) return new Response('Not Found', { status: 404 });

  return new Response(key, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
