import { CONTACT_EMAIL, REPO_URL, SITE_URL } from '@/lib/site';

const LLMS_TXT = `# Prompt2App

> Describe a web app in plain English or by voice, and get a working single-file HTML app you can preview, refine and download.

## Key Pages

- [Home](${SITE_URL}/): What Prompt2App does, example prompts and answers to common questions.
- [Studio](${SITE_URL}/studio): Workspace to generate, preview and refine apps.
- [API Docs](${SITE_URL}/api-docs): OpenAPI reference for the HTTP endpoints.
- [Privacy Policy](${SITE_URL}/privacy): Data handling, third-party services and contact details.
- [Terms of Use](${SITE_URL}/terms): Usage terms and open-source licensing.

## Source & Author

- [GitHub Repository](${REPO_URL}): Source code, architecture docs and issue tracker.
- [Author: Tanish Poddar](https://tanisheesh.in): Portfolio and contact (${CONTACT_EMAIL}).
- [Sponsor](https://github.com/sponsors/tanisheesh): Support ongoing open-source maintenance.
`;

export function GET() {
  return new Response(LLMS_TXT, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
