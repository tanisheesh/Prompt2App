# Prompt2App — Architecture

---

## 1. Stack & Runtime

| Layer | Technology | Runtime / Region / Notes |
|---|---|---|
| Framework | Next.js (App Router, Turbopack) · TypeScript (`strict: true`) | Node.js `26.x` on Vercel · `22.x` in CI |
| UI & Styling | React · Tailwind CSS · Radix UI (`dialog`, `dropdown-menu`, `scroll-area`, `toast`) · `lucide-react` | Obsidian dark CSS variables (`#0C0C0E`), self-hosted `Inter` & `JetBrains Mono` (`next/font/google`) |
| Validation | Zod | `src/lib/schemas.ts`: payloads of `/api/generate` and `/api/enhance`, byte bounds of `/api/transcribe`; the OpenAPI file is built from the same schemas |
| AI Code Generation | `groq-sdk` — `openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b` | `55s` SDK timeout · `maxRetries: 2` · `max_completion_tokens` up to `32,768` |
| Speech-to-Text | `whisper-large-v3-turbo` via browser `MediaRecorder` + `POST /api/transcribe` | `audio/webm` / `audio/mp4` · `300 B–15 MB` |
| Client Persistence | Browser `localStorage` (`prompt2app_projects_v2`, `prompt2app_active_project_v2`) | Stateless server · up to `25` projects × `15` versions |
| Testing | Vitest (unit + API) · Playwright + axe-core · Biome | Run by the `CI` workflow; AI calls are mocked |
| Security & CI | `vercel.json` HTTP headers · cross-origin `<iframe srcDoc>` · GitHub Actions (`CI`, `CodeQL`, `Gitleaks`, `Dependency Review`, `Renovate`) | `Permissions-Policy` allows `microphone=(self)` while isolating iframes |

---

## 2. System Topology & Components

```mermaid
flowchart LR
  User[Browser Client / and /studio] -->|HTTPS POST JSON or FormData| Routes[Next.js App Router APIs]
  Routes -->|Rate limit + Zod + File Validation| GroqLib[src/lib/groq.ts + prompts.ts]
  GroqLib -->|Streaming Chat + Whisper Audio| GroqCloud[Groq Cloud LPU API]
  GroqCloud -->|ReadableStream Chunks| User
  User -->|Persist Snapshots| LocalStore[(Browser localStorage)]
  User -->|injectSandboxRuntime| Sandbox[Cross-Origin iframe srcDoc]
  Sandbox -->|PROMPT2APP_RUNTIME_ERROR postMessage| User
```

```text
src/
  app/
    page.tsx, studio/page.tsx    Home page and Studio; they only compose components
    privacy/, terms/             Legal pages
    not-found.tsx, error.tsx     404 page and error boundary
    api/
      generate/route.ts          Streaming HTML generation & multi-turn refinement (maxDuration = 60)
      enhance/route.ts           AI prompt specification expander (maxDuration = 30)
      transcribe/route.ts        Audio transcription via Groq Whisper V3 Turbo (maxDuration = 30)
      health/route.ts            Health check used by the footer
      openapi.json/route.ts      OpenAPI document
    api-docs/, llms.txt/, indexnow-key.txt/   API reference, AI search index, IndexNow key
    layout.tsx, globals.css      Fonts, shared metadata, dark theme tokens & scrollbars
    icon.svg, apple-icon.tsx, opengraph-image.tsx, manifest.ts, robots.ts, sitemap.ts
  components/
    site-header.tsx, site-footer.tsx, legal-page.tsx, message-page.tsx, brand-logo.tsx
    landing/                     Home page sections; launch-provider.tsx hands prompts to the Studio
    studio/
      studio-workspace.tsx       Studio controller: URL handoff, state, layout
      studio-start.tsx           Empty Studio with composer and saved apps
      workspace-toolbar.tsx, workspace-mobile-bar.tsx, workspace-switchers.tsx, model-picker.tsx
      workspace-stage.tsx        Preview / Code / Split
      preview-canvas.tsx         Sandboxed iframe stage, device frames, runtime error banner
      code-viewer.tsx            Streaming line-numbered source viewer with live search & copy
      project-sidebar.tsx, mobile-edit-bar.tsx   Version history and follow-up prompts
      prompt-composer.tsx, voice-recorder-button.tsx, starter-templates.tsx
      projects-dialog.tsx, saved-app-summary.tsx, studio-header.tsx
    ui/                          Radix UI primitives, icon-button, segmented-control
  hooks/
    use-app-generation.ts        Runs one build at a time, with cancellation
    use-projects.ts              Projects and versions, mirrored to localStorage
    use-saved-projects.ts, use-copy-to-clipboard.ts, use-health-status.ts, use-toast.ts
  lib/
    groq.ts, api-responses.ts    Server-only: Groq client, error mapping and logging
    rate-limit.ts, schemas.ts    Per-IP limiter, Zod schemas and size limits
    models.ts, prompts.ts        Model catalog and fallbacks, system prompts, starter templates
    html-output.ts               cleanHtmlOutput()
    sandbox.ts                   Storage shim, link guard, error bridge, isolated new-tab page
    storage.ts                   Quota-safe localStorage project & version manager
    generation-client.ts, api-client.ts, html-export.ts   Browser side of builds, errors, downloads
    openapi.ts, page-metadata.ts, site.ts, types.ts, utils.ts
  types/global.d.ts              CSS and image module declarations for TypeScript 7
tests/
  unit/, api/                    Vitest
  e2e/                           Playwright + axe
```

### Streaming Generation Route (`src/app/api/generate/route.ts`)
Checks the rate limit, validates `{ prompt, model?, currentCode? }` with Zod, selects `SYSTEM_PROMPT_GENERATE` or `SYSTEM_PROMPT_REFINE`, loops through the requested model plus `FALLBACK_MODELS`, and streams token deltas directly over a `ReadableStream<Uint8Array>`. Exposes `X-Model-Used` and binds both `req.signal` and `ReadableStream.cancel()` to the abort controller of the Groq stream, so cancelled builds immediately stop upstream token generation.

### Studio Workbench (`src/components/studio/studio-workspace.tsx`)
Connects three parts: `use-projects.ts` (saved projects and versions), `use-app-generation.ts` (one build at a time, cancellation), and `generation-client.ts` (reading the stream and estimating `tok/s` as characters / `3.8` per elapsed second). It handles immutable version creation, `Preview / Code / Split` switching, Desktop/Tablet/Mobile viewports, mobile drawer/quick-edit UX, and `.html` Blob exports.

### Sandbox Runtime Bridge (`src/lib/sandbox.ts`)
Pre-processes generated HTML before setting `srcDoc` (leaving downloadable `.html` clean). Injects dark scrollbar rules, a `try/catch` in-memory `localStorage` and `sessionStorage` polyfill for opaque origins, an empty `href=""` / `href="#"` navigation guard, and an instance-scoped `window.onerror` + `unhandledrejection` `postMessage` bridge. `buildIsolatedPreviewPage()` wraps an app for "Open in new tab": a `blob:` page inherits the site origin, so the generated code only runs in a sandboxed frame inside it.

---

## 3. End-to-End Request Flow

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant UI as Studio UI (/studio)
  participant Transcribe as POST /api/transcribe
  participant Generate as POST /api/generate
  participant Groq as Groq Cloud LPU
  participant Store as localStorage
  participant Frame as Sandboxed iframe

  opt Voice Dictation
    U->>UI: Records audio via MediaRecorder
    UI->>Transcribe: FormData (audio 300B..15MB)
    Transcribe->>Groq: whisper-large-v3-turbo
    Groq-->>UI: Transcribed prompt text
  end

  U->>UI: Submits prompt (or refinement with currentCode)
  UI->>Generate: POST /api/generate { prompt, model, currentCode? }
  Generate->>Generate: Zod validation + model fallback ordering
  Generate->>Groq: chat.completions.create({ stream: true })
  loop Streaming Chunks
    Groq-->>Generate: Delta tokens
    Generate-->>UI: UTF-8 chunk stream
    UI->>UI: cleanHtmlOutput() + live line/toks telemetry
  end
  UI->>Store: Persist AppVersion (v1, v2...) under prompt2app_projects_v2
  UI->>Frame: injectSandboxRuntime(code, instanceId) -> srcDoc
  opt Runtime JS Error in Generated App
    Frame-->>UI: postMessage(PROMPT2APP_RUNTIME_ERROR)
    U->>UI: Clicks "Fix error" -> triggers refinement flow
  end
```

1. **Input capture:** User types a prompt, expands a draft via `POST /api/enhance`, picks a starter template, or dictates speech via `MediaRecorder` → `POST /api/transcribe`.
2. **Stream orchestration:** `/studio` opens a `fetch` stream with an `AbortController` to `POST /api/generate`.
3. **Deterministic stream cleaning:** `cleanHtmlOutput()` strips reasoning blocks (`<think>...</think>`) and outer markdown fences as chunks arrive.
4. **Local snapshot persistence:** Once complete and verified `>= 30` chars, the un-shimmed HTML is saved as an `AppVersion` inside `prompt2app_projects_v2`.
5. **Isolated preview & repair:** `PreviewCanvas` injects `injectSandboxRuntime()` into `<head>` and renders the app inside an opaque-origin `<iframe srcDoc>`. Any runtime error posts back to the Studio banner for 1-click AI patching.

---

## 4. Client Storage Schema (`localStorage`)

Prompt2App runs zero server databases. All projects and snapshots live locally in the user's browser:

```mermaid
erDiagram
  BROWSER_STORAGE ||--o{ PROJECT_ITEM : "prompt2app_projects_v2 (max 25)"
  PROJECT_ITEM ||--o{ APP_VERSION : "versions (max 15)"
```

| Storage Key / Entity | Fields & Types | Constraints / Behavior | Purpose |
|---|---|---|---|
| `prompt2app_projects_v2` | `ProjectItem[]` JSON array | Capped at `25` projects, validated on load via `isValidProjectItem()` | Workspace project list |
| `prompt2app_active_project_v2` | `string` (project UUID) | Cleared on "New" or delete | Restores active project on reload |
| `ProjectItem` | `id`, `title` (`<= 42` chars), `createdAt`, `updatedAt`, `currentVersionId`, `versions` | Sorted newest-first on updates | Groups version timeline |
| `AppVersion` | `id`, `versionNumber`, `prompt`, `code`, `model`, `createdAt`, `durationMs?`, `tokensPerSec?` | Capped at `15` latest versions/project | Immutable time-travel snapshots |

**Quota-Safe Pruning (`saveProjects()`):** If `localStorage.setItem` throws `QuotaExceededError`, the manager drops oldest projects iteratively; if even 1 project exceeds quota, it trims that project to its latest `2` versions before retrying.

---

## 5. Caching, State & Concurrency Control

- **Server routes:** Intentionally uncached (`Cache-Control: no-cache, no-transform` on `/api/generate`). `getGroqClient()` caches a single `Groq` SDK instance per `GROQ_API_KEY` value in Node.js process memory.
- **Rate limiting:** `src/lib/rate-limit.ts` counts requests per client IP in fixed one-minute windows, in memory. Every server instance counts on its own, so it slows down a single client but is not a global quota.
- **Single active build invariant:** `generate()` in `use-app-generation.ts` first aborts the previous build, preventing overlapping streams from racing state updates.
- **URL handoff deduplication:** `lastHandledSearchRef` ensures query-string launches (`/studio?prompt=...`) execute once even under React Strict Mode re-renders before calling `router.replace('/studio')`.
- **Voice unmount guard:** `VoiceRecorderButton` tracks `unmountedRef` and immediately stops `MediaStream` tracks and `setInterval` timers on unmount.

---

## 6. AI / LLM Design

### Models & Token Budgets

| Task | Provider & Model | Max Input | Max Output | Timeout / Retries | Temperature |
|---|---|---|---|---|---|
| Primary App Generation / Refine | Groq · `openai/gpt-oss-120b` (`~500 tok/s`) | `12,000` char prompt (+ `250,000` char code) | `32,768` tokens | `55s` SDK / `60s` route · 2 retries | `0.3` |
| Frontend Specialist Model | Groq · `qwen/qwen3.8-27b` (`~450 tok/s`) | Same Zod limits | `16,384` tokens | `55s` SDK / `60s` route · 2 retries | `0.3` |
| Rapid Turbo / Fallback | Groq · `openai/gpt-oss-20b` (`~1,000 tok/s`) | Same Zod limits | `32,768` tokens | `55s` SDK / `60s` route · 2 retries | `0.3` |
| Prompt Enhancer | Groq · `gpt-oss-20b` → `120b` → `qwen3.8-27b` | `4,000` char prompt | `600` tokens | `30s` route maxDuration | `0.45` |
| Voice Dictation | Groq · `whisper-large-v3-turbo` | `300 B–15 MB` audio | Transcription JSON | `30s` route maxDuration | `0.0` |

### Input & Pre-Processing
Zod trims leading/trailing whitespace and rejects empty/oversized prompts (`< 2` or `> 12,000` chars on generate, `> 4,000` on enhance) and oversized HTML refinement inputs (`> 250,000` chars) before constructing model messages.

### System Prompt & Output Hygiene
- `SYSTEM_PROMPT_GENERATE` enforces raw `<!DOCTYPE html>...</html>` output, viewport meta, Tailwind CDN, `Inter` / `JetBrains Mono`, realistic sample data, `e.preventDefault()` on forms, and `try/catch` storage wrappers.
- `SYSTEM_PROMPT_REFINE` wraps the existing HTML in an explicit `CURRENT APPLICATION HTML` fenced block separated from `REQUESTED CHANGES / REFINEMENT` and forbids partial snippets, diffs, or omitted-code placeholder comments.
- `cleanHtmlOutput()` deterministically strips `<think>...</think>` blocks, waits out unclosed `<think>` tags during streaming until `<!DOCTYPE html` or `<html` appears, removes leading/trailing markdown fences only at document boundaries (preserving backticks inside JS template literals), and trims trailing prose after `</html>`.

### Failure Handling & Self-Healing
- Both `/api/generate` and `/api/enhance` iterate fallback models if a model throws or returns empty output.
- Generated JS exceptions inside the preview iframe are captured via `window.onerror` / `unhandledrejection` (filtering noisy `ResizeObserver` and opaque `'Script error.'` events) and presented with a 1-click **Fix error** prompt shortcut.

---

## 7. API Contracts

| Method | Route | Auth & Rate Limit | Request Schema / Bounds | Responses (`2xx` / `4xx` / `5xx`) |
|---|---|---|---|---|
| `POST` | `/api/generate` | Public · `10`/min per IP | JSON `{ prompt: 2..12k chars, model?, currentCode?: <=250k }` | `200 text/plain` stream (`X-Model-Used`) · `400` Zod/JSON · `429` · `499` abort · `500` no API key · `502` upstream |
| `POST` | `/api/enhance` | Public · `20`/min per IP | JSON `{ prompt: 2..4k chars }` | `200 { enhancedPrompt }` · `400` invalid · `429` · `499` abort · `500` no API key · `502` upstream |
| `POST` | `/api/transcribe` | Public · `10`/min per IP | `multipart/form-data` field `audio` (`File`, `300 B–15 MB`) | `200 { text }` · `400` missing/short/not form data · `413` >15 MB · `429` · `499` abort · `500` no API key · `502` upstream |
| `GET` | `/api/health` | Public | — | `200 { status: "ok", checks, ... }` · `503` if `GROQ_API_KEY` is missing |
| `GET` | `/api/openapi.json` | Public | — | `200` OpenAPI 3.1 document, shown at `/api-docs` |

*(Vercel limits request bodies of functions to 4.5 MB, so on the live site larger recordings are rejected by the platform before they reach the 15 MB check.)*

---

## 8. Security Controls

- **Secrets isolation:** `GROQ_API_KEY` is accessed exclusively in `src/lib/groq.ts` on the Node.js server; zero `NEXT_PUBLIC_` secret variables exist.
- **Cross-origin iframe sandboxing:** Preview iframes use `sandbox="allow-scripts allow-forms allow-popups allow-modals allow-downloads"`, omitting `allow-same-origin` and `allow-top-navigation` so generated JavaScript runs in an opaque origin unable to access host cookies, DOM, or `localStorage`.
- **Scoped `postMessage` & link guard:** The Studio accepts a runtime error message only if its origin is `"null"`, its source is the preview frame, and its `instanceId` (React `useId()`) matches; `parseRuntimeErrorMessage()` then checks every field and limits the text to `500` characters. External links receive `target="_blank" rel="noopener noreferrer"` while `href="#"` / `""` clicks are intercepted.
- **Errors and logs:** `src/lib/api-responses.ts` logs failures with a constant message and without request input, and answers with generic texts, because provider messages can contain account details.
- **Third-party script:** `/api-docs` loads the Scalar viewer from jsDelivr, pinned to one version with an integrity hash.
- **HTTP headers (`vercel.json`):** Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, and `Permissions-Policy: camera=(), microphone=(self), geolocation=()` (enabling Whisper mic capture on Prompt2App while blocking camera, geolocation, and third-party/iframe mic access).

---

## 9. Error Handling, Reliability & Observability

| Failure Mode | System Behavior | Surfaced / Logged |
|---|---|---|
| Invalid JSON / Zod input | Returns `400` with first validation issue before Groq call | Destructive toast in UI |
| Audio too short or > 15 MB | Returns `400` (`< 300 B`) or `413` (`> 15 MB`) | Destructive toast in UI |
| Primary Groq model failure / `429` | Cascades across `FALLBACK_MODELS`; returns `502` if all fail | `console.error` per failed model + `X-Model-Used` header |
| Client disconnects or clicks **Stop** | `req.signal` aborts the Groq stream immediately (`499`) | Clean UI reset; prior snapshot intact |
| Missing `GROQ_API_KEY` | `getGroqClient()` throws descriptive config error (`500`); `/api/health` answers `503` | `console.error` in Vercel logs, "System Degraded" in the footer |
| One client sends too many requests | `429` with `Retry-After` before any Groq call | Destructive toast in UI |
| Generated app error or blocked storage | In-memory `Storage` shim prevents crash; `postMessage` banner offers **Fix error** | Non-blocking error bar in `PreviewCanvas` |

---

## 10. Performance Budgets & Scale Ceilings

| Parameter / Limit | Current Configured Value | What Breaks at 10x / 100x Load | Next Scaling Step |
|---|---|---|---|
| Serverless function timeout | `60s` on `/api/generate` · `30s` on `/api/enhance`, `/api/transcribe` | Very complex refinements or slow upstream streams hit `60s` Hobby cap | Fluid Compute + incremental AST/diff patching |
| Single-file refinement payload | `currentCode <= 250,000` chars · `16,384–32,768` output tokens | Apps exceeding ~`1,000` lines saturate context/output token budget | Send targeted section/AST diffs instead of full HTML |
| Shared Groq account RPM/TPM | Single `GROQ_API_KEY` across all public visitors · per-IP limit on each server instance | Traffic spikes trigger concurrent `429` across all 3 models | Move the in-memory limiter to a shared store (Upstash) + optional BYOK key |
| Browser `localStorage` | `~5 MB` origin cap (`25` projects × `15` versions) | Heavy users storing large apps hit frequent auto-pruning | Migrate project snapshot store to browser `IndexedDB` |

---

## 11. Explicit Scope Cuts

- **Server database & authentication** — Excluded to keep prototyping instant, stateless, and zero-infra-cost.
- **Multi-file bundle / zip export** — Excluded so downloaded `.html` files open in any browser without Node.js.
- **Public gallery & user-app hosting** — Excluded to avoid moderation, storage, and security abuse liability.

---

<div align="center">

<h3>Tanish Poddar</h3>

<a href="https://tanisheesh.in"><img src="https://img.shields.io/badge/Website-tanisheesh.in-111111?style=flat-square&logo=googlechrome&logoColor=white" alt="Website"></a>
<a href="https://linkedin.com/in/tanisheesh"><img src="https://img.shields.io/badge/LinkedIn-tanisheesh-0A66C2?style=flat-square" alt="LinkedIn"></a>
<a href="https://github.com/tanisheesh"><img src="https://img.shields.io/badge/GitHub-tanisheesh-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub"></a>
<a href="mailto:hi@tanisheesh.in"><img src="https://img.shields.io/badge/Email-hi%40tanisheesh.in-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>

</div>
