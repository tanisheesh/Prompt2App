import { Monitor, Smartphone, Tablet } from 'lucide-react';

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      className="scroll-mt-16 border-t border-border"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Designed for fast, iterative prototyping.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl">
              No project scaffolding, no package lockfiles, and no waiting
              20 seconds on a blank spinner.
            </p>
          </div>
          <span className="font-code text-xs text-muted-foreground">
            Single-file HTML5 output
          </span>
        </div>
        {/* Asymmetric 2x2 Architectural Grid with real UI artifacts inside */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border rounded-2xl overflow-hidden">
          {/* Cell 1: Sub-3s Streaming */}
          <div className="border-r border-b border-border bg-card/50 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="font-code text-[11px] text-muted-foreground">
                01 / INFERENCE
              </span>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                500–1,000 tok/s LPU code streaming
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Switch between OpenAI GPT-OSS 120B, Qwen 3.8 27B, and
                GPT-OSS 20B with automatic fallback if a model hits rate
                limits.
              </p>
            </div>
            {/* Mini Telemetry Artifact */}
            <div className="rounded-xl border border-border bg-background p-3 font-code text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-foreground">openai/gpt-oss-120b</span>
                <span className="text-emerald-500 tabular-nums">~500 tok/s</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-[82%] rounded-full bg-foreground" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>openai/gpt-oss-20b</span>
                <span className="tabular-nums">~1,000 tok/s</span>
              </div>
            </div>
          </div>
          {/* Cell 2: Iterative Versioning */}
          <div className="border-r border-b border-border bg-card/50 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="font-code text-[11px] text-muted-foreground">
                02 / ITERATION
              </span>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                Conversational edits with version snapshots
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Refine layouts, add charts, or fix bugs in plain English.
                Every change appends a clean snapshot so you can roll back
                anytime.
              </p>
            </div>
            {/* Mini Version Diff Artifact */}
            <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-3 font-code text-xs overflow-x-auto">
              <span className="rounded border border-border px-2 py-1 text-muted-foreground">
                v1 Initial
              </span>
              <span className="text-muted-foreground/50">→</span>
              <span className="rounded border border-border px-2 py-1 text-muted-foreground">
                v2 +Search
              </span>
              <span className="text-muted-foreground/50">→</span>
              <span className="rounded bg-primary px-2 py-1 text-primary-foreground font-medium">
                v3 +CSV Export
              </span>
            </div>
          </div>
          {/* Cell 3: Sandboxed Responsive Workbench */}
          <div className="border-r border-b border-border bg-card/50 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="font-code text-[11px] text-muted-foreground">
                03 / RUNTIME
              </span>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                Responsive viewport frames & self-healing sandbox
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Inspect Desktop, 768px Tablet, and 390px Mobile frames in an
                isolated iframe with an injected storage shim and 1-click JS
                error patching.
              </p>
            </div>
            {/* Mini Viewport Bar Artifact */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs">
              <div className="inline-flex items-center gap-3 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-foreground font-medium">
                  <Monitor className="h-3.5 w-3.5" /> 100%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Tablet className="h-3.5 w-3.5" /> 768px
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5" /> 390px
                </span>
              </div>
              <span className="font-code text-[11px] text-emerald-500">
                sandboxed
              </span>
            </div>
          </div>
          {/* Cell 4: Voice + Zero-Dependency Export */}
          <div className="border-r border-b border-border bg-card/50 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="font-code text-[11px] text-muted-foreground">
                04 / PORTABILITY
              </span>
              <h3 className="mt-2 text-base font-semibold text-foreground">
                Voice dictation & zero-dependency export
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Dictate specs in any browser with Whisper V3 Turbo, then
                download a single portable <code>.html</code> file that
                runs in any browser with no build step.
              </p>
            </div>
            {/* Mini Export Artifact */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 font-code text-xs">
              <span className="text-foreground truncate">
                expense-tracker-v2.html
              </span>
              <span className="text-muted-foreground shrink-0">
                14.2 KB · standalone
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
