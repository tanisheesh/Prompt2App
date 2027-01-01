'use client';

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCw,
} from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { IconButton } from '@/components/ui/icon-button';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import type { GroqModelId, ViewportMode, WorkspaceTab } from '@/lib/types';
import { ModelPicker } from './model-picker';
import { WorkspaceMobileBar } from './workspace-mobile-bar';
import { TabSwitcher, ViewportSwitcher } from './workspace-switchers';

interface WorkspaceToolbarProps {
  projectTitle: string;
  versionNumber: number;
  selectedModel: GroqModelId;
  onModelChange: (model: GroqModelId) => void;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  viewport: ViewportMode;
  onViewportChange: (viewport: ViewportMode) => void;
  isGenerating: boolean;
  code: string;
  tokensPerSec?: number;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenMobileDrawer: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  savedProjectsCount: number;
  onNewProject: () => void;
  onOpenProjectsModal: () => void;
  onReloadPreview: () => void;
  onOpenNewTab: () => void;
  onDownloadHtml: () => void;
}

const outlineButtonClass =
  'h-7 shrink-0 items-center rounded-lg border border-border bg-card text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground';

export function WorkspaceToolbar({
  projectTitle,
  versionNumber,
  selectedModel,
  onModelChange,
  activeTab,
  onTabChange,
  viewport,
  onViewportChange,
  isGenerating,
  code,
  tokensPerSec,
  sidebarOpen,
  onToggleSidebar,
  onOpenMobileDrawer,
  isFullscreen,
  onToggleFullscreen,
  savedProjectsCount,
  onNewProject,
  onOpenProjectsModal,
  onReloadPreview,
  onOpenNewTab,
  onDownloadHtml,
}: WorkspaceToolbarProps) {
  const { copied, copy } = useCopyToClipboard();
  const isReady = Boolean(code) && !isGenerating;

  return (
    <header className="flex shrink-0 flex-col border-b border-border bg-background">
      <div className="flex h-12 w-full items-center justify-between gap-2 px-2.5 sm:px-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {!isFullscreen && (
            <>
              <IconButton
                label={sidebarOpen ? 'Hide chat panel' : 'Show chat panel'}
                onClick={onToggleSidebar}
                className="hidden lg:inline-flex"
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </IconButton>
              <IconButton
                label="Open versions and chat panel"
                onClick={onOpenMobileDrawer}
                className="border border-border bg-card text-foreground lg:hidden"
              >
                <MessageSquare className="h-3.5 w-3.5" />
              </IconButton>
            </>
          )}

          <Link
            href="/"
            className="shrink-0 rounded-lg"
            aria-label="Prompt2App home"
            title="Back to home page"
          >
            <BrandLogo size="sm" showText={false} />
          </Link>

          <div className="flex min-w-0 items-center gap-1.5">
            <h1 className="max-w-[100px] truncate text-xs font-medium text-foreground sm:max-w-[180px] sm:text-sm">
              {projectTitle}
            </h1>
            <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 font-code text-[10px] font-medium text-muted-foreground sm:text-[11px]">
              v{versionNumber}
            </span>
          </div>

          <ModelPicker
            selectedModel={selectedModel}
            onModelChange={onModelChange}
            disabled={isGenerating}
            className="hidden h-7 bg-card px-2.5 text-muted-foreground hover:text-foreground xl:inline-flex"
          />

          <button
            type="button"
            onClick={onNewProject}
            className={`inline-flex gap-1 px-2 ${outlineButtonClass}`}
            title="Start a new app"
            aria-label="Start a new app"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">New</span>
          </button>

          {savedProjectsCount > 0 && (
            <button
              type="button"
              onClick={onOpenProjectsModal}
              className={`hidden gap-1.5 px-2.5 2xl:inline-flex ${outlineButtonClass}`}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>My Apps ({savedProjectsCount})</span>
            </button>
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <TabSwitcher value={activeTab} onChange={onTabChange} />
          {activeTab !== 'code' && (
            <ViewportSwitcher value={viewport} onChange={onViewportChange} />
          )}
        </div>

        <div className="flex items-center gap-1">
          {isGenerating && (
            <span className="mr-2 hidden items-center gap-1.5 text-xs tabular-nums text-muted-foreground 2xl:inline-flex">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground" />
              <span>
                {tokensPerSec ? `${tokensPerSec} tok/s` : 'Generating...'}
              </span>
            </span>
          )}

          {savedProjectsCount > 0 && (
            <IconButton
              label={`Open saved apps (${savedProjectsCount})`}
              onClick={onOpenProjectsModal}
              className="hidden md:inline-flex 2xl:hidden"
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </IconButton>
          )}
          <IconButton
            label="Refresh preview"
            onClick={onReloadPreview}
            disabled={!isReady}
          >
            <RotateCw className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Open preview in new tab"
            onClick={onOpenNewTab}
            disabled={!isReady}
            className="hidden sm:inline-flex"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </IconButton>

          <button
            type="button"
            onClick={() => copy(code)}
            disabled={!code}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-35 sm:px-2.5"
            aria-label={copied ? 'Copied' : 'Copy HTML code'}
            title="Copy HTML code"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="hidden lg:inline">
              {copied ? 'Copied' : 'Copy'}
            </span>
          </button>

          <button
            type="button"
            onClick={onDownloadHtml}
            disabled={!isReady}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-35 sm:px-3"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden whitespace-nowrap lg:inline">
              Download HTML
            </span>
            <span className="lg:hidden">Save</span>
          </button>
        </div>
      </div>

      <WorkspaceMobileBar
        activeTab={activeTab}
        onTabChange={onTabChange}
        viewport={viewport}
        onViewportChange={onViewportChange}
        savedProjectsCount={savedProjectsCount}
        onOpenProjectsModal={onOpenProjectsModal}
        onOpenNewTab={onOpenNewTab}
        canOpen={isReady}
      />
    </header>
  );
}
