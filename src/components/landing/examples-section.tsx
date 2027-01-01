'use client';

import { ArrowUpRight } from 'lucide-react';
import { STARTER_TEMPLATES } from '@/lib/prompts';
import { useLaunch } from './launch-provider';

export function ExamplesSection() {
  const { launch } = useLaunch();

  return (
    <section id="blueprints" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Start from an example
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Click any prompt below to build it live in Studio, then customize
            it.
          </p>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {STARTER_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => launch(template.prompt)}
              className="group flex w-full flex-col justify-between gap-2 px-5 py-4 text-left transition-colors hover:bg-secondary/45 sm:flex-row sm:items-center"
            >
              <span className="min-w-0 max-w-full flex-1 pr-4">
                <span className="flex items-center gap-2.5">
                  <span className="text-sm font-medium text-foreground">
                    {template.title}
                  </span>
                  <span className="font-code text-[11px] text-muted-foreground">
                    {template.category}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {template.prompt}
                </span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-foreground">
                <span>Build</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
