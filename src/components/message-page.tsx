import type { ReactNode } from 'react';

interface MessagePageProps {
  eyebrow: string;
  title: string;
  description: string;
  reference?: string;
  children: ReactNode;
}

const baseButtonClass =
  'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors';
export const primaryActionClass = `${baseButtonClass} bg-primary text-primary-foreground hover:bg-primary/90`;
export const secondaryActionClass = `${baseButtonClass} border border-border bg-card text-foreground hover:bg-secondary`;

/** Full-page message with actions, shared by the 404 and error pages. */
export function MessagePage({
  eyebrow,
  title,
  description,
  reference,
  children,
}: MessagePageProps) {
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-code text-xs text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {reference && (
        <p className="mt-2 font-code text-xs text-muted-foreground">
          Reference: {reference}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {children}
      </div>
    </main>
  );
}
