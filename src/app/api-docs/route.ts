import { SITE_URL } from '@/lib/site';

// Pinned with a hash, so the CDN cannot serve a different script.
const SCALAR_URL =
  'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js';
const SCALAR_INTEGRITY =
  'sha384-xe2T/vWpnA8/GyHv6E94/qAF/Ajwj9UzVI2Q5fRon0voFzu5RRIIc+3+XDsFp5zB';

const DESCRIPTION =
  'HTTP API reference for Prompt2App: generate and refine single-file web apps, enhance prompts, transcribe voice recordings and check service health.';

const HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Prompt2App API Docs</title>
    <meta name="description" content="${DESCRIPTION}" />
    <link rel="canonical" href="${SITE_URL}/api-docs" />
  </head>
  <body>
    <noscript>
      <h1>Prompt2App API</h1>
      <p>${DESCRIPTION}</p>
      <h2>POST /api/generate</h2>
      <p>Streams a complete HTML document for a prompt. Send currentCode to refine an existing app.</p>
      <h2>POST /api/enhance</h2>
      <p>Turns a short idea into a detailed app prompt.</p>
      <h2>POST /api/transcribe</h2>
      <p>Turns an uploaded voice recording into text.</p>
      <h2>GET /api/health</h2>
      <p>Returns the service status as JSON: 200 if it works, 503 if a check failed.</p>
      <p><a href="/api/openapi.json">OpenAPI description</a> · <a href="/">Home</a></p>
    </noscript>
    <script
      id="api-reference"
      data-url="/api/openapi.json"
      data-configuration='{"theme":"default","darkMode":true,"layout":"modern"}'
    ></script>
    <script src="${SCALAR_URL}" integrity="${SCALAR_INTEGRITY}" crossorigin="anonymous"></script>
  </body>
</html>`;

export function GET() {
  return new Response(HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
