'use client';

import { Code2, Eye } from 'lucide-react';
import { useState } from 'react';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';

type DemoTab = 'preview' | 'code';

const DEMO_TABS: readonly SegmentedOption<DemoTab>[] = [
  { value: 'preview', label: 'Preview', icon: Eye },
  { value: 'code', label: 'Code', icon: Code2 },
];

const DEMO_BARS = [36, 42, 40, 54, 62, 58, 70, 76, 82, 80, 91, 100] as const;

export function ShowcaseWindow() {
  const [demoTab, setDemoTab] = useState<DemoTab>('preview');

  return (
    <div className="mt-16 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
      <div className="flex items-center justify-between border-b border-border bg-secondary/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="ml-2 font-code text-[11px] text-muted-foreground hidden sm:inline">
            Revenue Telemetry · v2
          </span>
        </div>

        <SegmentedControl
          label="Demo view"
          value={demoTab}
          options={DEMO_TABS}
          onChange={setDemoTab}
          className="h-7"
          optionClassName="py-0.5 text-[11px]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border">
        {/* Left Version Rail */}
        <div className="md:col-span-4 p-4 sm:p-5 bg-background/50 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="rounded-xl border border-border/70 bg-secondary/25 p-3">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span className="font-code font-medium text-foreground">
                  v1
                </span>
                <span className="font-code">2.3s</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Monthly revenue dashboard with MRR, active accounts, and
                12-month growth bar chart.
              </p>
            </div>

            <div className="rounded-xl border border-foreground/20 bg-card p-3 shadow-sm">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span className="font-code font-medium text-emerald-500">
                  v2 · Active
                </span>
                <span className="font-code">1.8s</span>
              </div>
              <p className="text-xs text-foreground leading-relaxed">
                Add cohort filter pills and 1-click CSV export.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground flex items-center justify-between">
            <span>Ask for changes...</span>
            <span className="font-code text-[10px] text-muted-foreground/70">
              ↵
            </span>
          </div>
        </div>

        {/* Right Live Preview / Source View */}
        <div className="md:col-span-8 bg-card min-h-[290px]">
          {demoTab === 'preview' ? (
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Net Revenue
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Updated live inside isolated browser sandbox
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground">
                    Enterprise
                  </span>
                  <span className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground">
                    Export CSV
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="rounded-xl border border-border bg-background p-3.5">
                  <p className="text-[11px] text-muted-foreground">MRR</p>
                  <p className="mt-1 text-base sm:text-xl font-semibold tabular-nums">
                    $48,290
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    Accounts
                  </p>
                  <p className="mt-1 text-base sm:text-xl font-semibold tabular-nums">
                    1,842
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    Retention
                  </p>
                  <p className="mt-1 text-base sm:text-xl font-semibold tabular-nums">
                    112.4%
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-end justify-between gap-2 h-24 pt-2">
                  {DEMO_BARS.map(
                    (val) => (
                      <div
                        key={val}
                        className="flex-1 rounded-t bg-foreground/80"
                        style={{ height: `${val}%` }}
                      />
                    )
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full bg-[#0A0A0A] p-5 font-code text-xs leading-relaxed text-zinc-300 overflow-x-auto">
              <pre>{`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Revenue Telemetry</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-950 text-zinc-100 p-6">
  <!-- One HTML file with CSS and JS, no build step -->
  <main id="app"></main>
</body>
</html>`}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
