'use client';

import Link from 'next/link';
import { BrandLogo, GitHubMark } from '@/components/brand-logo';
import { useSavedProjects } from '@/hooks/use-saved-projects';
import { REPO_URL } from '@/lib/site';

const SECTION_LINKS = [
  { href: '/#capabilities', label: 'Capabilities' },
  { href: '/#blueprints', label: 'Examples' },
  { href: '/#faq', label: 'FAQ' },
] as const;

export function SiteHeader() {
  const savedCount = useSavedProjects().length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-7">
          <Link href="/" className="shrink-0 rounded-lg">
            <BrandLogo size="sm" />
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-5 text-[13px] text-muted-foreground md:flex"
          >
            {SECTION_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
            {savedCount > 0 && (
              <Link
                href="/studio"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Workspace ({savedCount})
              </Link>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {savedCount > 0 && (
            <Link
              href="/studio"
              className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:hidden"
            >
              Saved ({savedCount})
            </Link>
          )}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <GitHubMark className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
