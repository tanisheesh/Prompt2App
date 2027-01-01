'use client';

import { ExternalLink, FolderOpen } from 'lucide-react';
import type { ViewportMode, WorkspaceTab } from '@/lib/types';
import { TabSwitcher, ViewportSwitcher } from './workspace-switchers';

interface WorkspaceMobileBarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  viewport: ViewportMode;
  onViewportChange: (viewport: ViewportMode) => void;
  savedProjectsCount: number;
  onOpenProjectsModal: () => void;
  onOpenNewTab: () => void;
  canOpen: boolean;
}

const actionClass =
  'inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-muted-foreground disabled:opacity-35';

/** Second toolbar row with the controls that do not fit below 768px. */
export function WorkspaceMobileBar({
  activeTab,
  onTabChange,
  viewport,
  onViewportChange,
  savedProjectsCount,
  onOpenProjectsModal,
  onOpenNewTab,
  canOpen,
}: WorkspaceMobileBarProps) {
  return (
    <div className="flex items-center justify-between gap-1.5 border-t border-border/60 bg-secondary/20 px-2.5 py-1.5 md:hidden">
      <TabSwitcher value={activeTab} onChange={onTabChange} compact />

      {activeTab === 'preview' && (
        <ViewportSwitcher value={viewport} onChange={onViewportChange} compact />
      )}

      <div className="flex items-center gap-1">
        {savedProjectsCount > 0 && (
          <button
            type="button"
            onClick={onOpenProjectsModal}
            className={actionClass}
          >
            <FolderOpen className="h-3 w-3" />
            <span className="sr-only">Open saved apps</span>
            <span className="tabular-nums">({savedProjectsCount})</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenNewTab}
          disabled={!canOpen}
          className={actionClass}
        >
          <ExternalLink className="h-3 w-3" />
          <span>Open</span>
        </button>
      </div>
    </div>
  );
}
