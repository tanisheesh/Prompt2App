'use client';

import { ArrowUp } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface MobileEditBarProps {
  versionNumber: number;
  isGenerating: boolean;
  onSubmit: (prompt: string) => void;
}

/** One-line follow-up input shown below 1024px, where the chat panel is a drawer. */
export function MobileEditBar({
  versionNumber,
  isGenerating,
  onSubmit,
}: MobileEditBarProps) {
  const [value, setValue] = useState('');
  const trimmed = value.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed || isGenerating) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex shrink-0 items-center gap-2 border-t border-border bg-card p-2.5 lg:hidden"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={`Ask for changes on v${versionNumber}...`}
        aria-label="Ask for changes"
        disabled={isGenerating}
        className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
      />
      <button
        type="submit"
        disabled={isGenerating || !trimmed}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity disabled:opacity-30"
        aria-label="Send changes"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
