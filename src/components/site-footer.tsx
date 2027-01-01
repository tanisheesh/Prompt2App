'use client';

import Link from 'next/link';
import { type HealthState, useHealthStatus } from '@/hooks/use-health-status';

const HEALTH_ENDPOINT = '/api/health';

const STATUS_META: Record<HealthState, { dotClass: string; label: string }> = {
  checking: { dotClass: 'bg-zinc-400', label: 'Checking status...' },
  ok: { dotClass: 'bg-emerald-500', label: 'All Systems Functional' },
  degraded: { dotClass: 'bg-amber-500', label: 'System Degraded' },
};

const linkClass = 'transition-colors hover:text-foreground';
const nameClass =
  'font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors';

export function SiteFooter() {
  const { dotClass, label } = STATUS_META[useHealthStatus(HEALTH_ENDPOINT)];

  return (
    <footer className="border-t border-border py-6 text-xs text-muted-foreground">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:px-6 lg:flex-row">
        <p className="text-center lg:text-left">
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> |{' '}
          <a
            href="https://tanisheesh.in"
            target="_blank"
            rel="noopener noreferrer"
            className={nameClass}
          >
            Tanish Poddar
          </a>{' '}
          &amp;{' '}
          <a
            href="https://github.com/nishant-codess"
            target="_blank"
            rel="noopener noreferrer"
            className={nameClass}
          >
            Nishant
          </a>{' '}
          — crafted with{' '}
          <span aria-hidden="true" className="text-red-500">
            ❤
          </span>
        </p>

        <nav
          aria-label="Footer links and system status"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
        >
          <a
            href={HEALTH_ENDPOINT}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 ${linkClass}`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-2 w-2 rounded-full ${dotClass}`}
            />
            <span aria-live="polite">{label}</span>
          </a>
          <a href="/api-docs" className={linkClass}>
            API Docs
          </a>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
          <Link href="/terms" className={linkClass}>
            Terms
          </Link>
          <a
            href="https://github.com/sponsors/tanisheesh"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 ${linkClass}`}
          >
            <span aria-hidden="true" className="text-pink-500">
              ♥
            </span>
            <span>Sponsor</span>
          </a>
          <a
            href="https://buymeacoffee.com/tanisheesh"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Buy Me a Coffee
          </a>
        </nav>
      </div>
    </footer>
  );
}
