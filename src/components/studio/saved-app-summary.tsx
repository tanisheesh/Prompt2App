import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '@/lib/types';

/** Shared look of a saved app, used inside a link or a button. */
export const savedAppTileClass =
  'group flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-secondary/40';

export function SavedAppSummary({ project }: { project: ProjectItem }) {
  const updated = new Date(project.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-foreground">
          {project.title}
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          v{project.versions.length} · {updated}
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
    </>
  );
}
