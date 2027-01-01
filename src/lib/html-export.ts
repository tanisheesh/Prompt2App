import { buildIsolatedPreviewPage } from './sandbox';

const HTML_MIME = 'text/html;charset=utf-8';

export function toHtmlFilename(title: string, versionNumber?: number): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const suffix = versionNumber ? `-v${versionNumber}` : '';
  return `${slug || 'app'}${suffix}.html`;
}

export function downloadHtml(html: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([html], { type: HTML_MIME }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function openHtmlInNewTab(html: string, title: string): void {
  const page = buildIsolatedPreviewPage(html, title);
  const url = URL.createObjectURL(new Blob([page], { type: HTML_MIME }));
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
