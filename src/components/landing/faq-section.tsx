import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Does the downloaded file require Node.js, npm, or a backend server?',
    a: 'No. Prompt2App outputs a single .html document with its styles and scripts inside; common libraries such as Tailwind CSS load from public CDNs. You can double-click it to run locally in any browser, email it, or drop it onto Netlify, Vercel, or GitHub Pages.',
  },
  {
    q: 'How do follow-up edits and version history work?',
    a: 'Inside the Studio workspace, every prompt you send creates an immutable snapshot (v1, v2, v3...). You can ask for layout tweaks, dark mode, or new features, and switch back to any earlier version in one click.',
  },
  {
    q: 'Is my code sent to a public feed or shared with others?',
    a: 'No. Unlike public prompt galleries, your generated apps and version timelines are stored strictly in your own browser localStorage.',
  },
  {
    q: 'Which models are available for generation and voice input?',
    a: 'You can switch between OpenAI GPT-OSS 120B (best reasoning & complex UI), Qwen 3.8 27B (strong layout & styling), and GPT-OSS 20B (~1,000 tok/s speed), plus Whisper Large V3 Turbo for voice dictation.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Questions &amp; Answers
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Everything about how Prompt2App generates, sandboxes, and exports
              applications.
            </p>
          </div>

          <div className="divide-y divide-border border-b border-t border-border lg:col-span-8">
            {FAQ_ITEMS.map((item, index) => (
              <details
                key={item.q}
                name="faq"
                open={index === 0}
                className="group"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-foreground transition-colors hover:text-foreground/80 [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 pr-8 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
