'use client';

import type { ViewportMode, WorkspaceTab } from '@/lib/types';
import { CodeViewer } from './code-viewer';
import { PreviewCanvas } from './preview-canvas';

interface WorkspaceStageProps {
  activeTab: WorkspaceTab;
  code: string;
  isGenerating: boolean;
  viewport: ViewportMode;
  reloadKey: number;
  onAutoFixError: (message: string) => void;
}

export function WorkspaceStage({
  activeTab,
  code,
  isGenerating,
  viewport,
  reloadKey,
  onAutoFixError,
}: WorkspaceStageProps) {
  const preview = (
    <PreviewCanvas
      code={code}
      isGenerating={isGenerating}
      viewport={viewport}
      reloadKey={reloadKey}
      onAutoFixError={onAutoFixError}
    />
  );
  const source = <CodeViewer code={code} isGenerating={isGenerating} />;

  if (activeTab === 'preview') return preview;
  if (activeTab === 'code') return source;

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 divide-y divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0">
      <div className="h-full min-h-0 overflow-hidden">{preview}</div>
      <div className="h-full min-h-0 overflow-hidden">{source}</div>
    </div>
  );
}
