'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAppGeneration } from '@/hooks/use-app-generation';
import { useProjects } from '@/hooks/use-projects';
import {
  downloadHtml,
  openHtmlInNewTab,
  toHtmlFilename,
} from '@/lib/html-export';
import { DEFAULT_MODEL_ID, isValidModelId } from '@/lib/models';
import { createNewProject } from '@/lib/storage';
import type {
  GroqModelId,
  ProjectItem,
  ViewportMode,
  WorkspaceTab,
} from '@/lib/types';
import { MobileEditBar } from './mobile-edit-bar';
import { ProjectSidebar } from './project-sidebar';
import { ProjectsDialog } from './projects-dialog';
import { StudioStart } from './studio-start';
import { WorkspaceStage } from './workspace-stage';
import { WorkspaceToolbar } from './workspace-toolbar';

export function StudioWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] =
    useState<GroqModelId>(DEFAULT_MODEL_ID);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('preview');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [projectsDialogOpen, setProjectsDialogOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const lastHandledSearchRef = useRef<string | null>(null);

  const {
    projects,
    activeProject,
    activeVersion,
    hydrate,
    restoreLastOpened,
    openProject,
    saveProject,
    deleteProject,
    clearProjects,
    selectVersion,
  } = useProjects();

  const reloadPreview = useCallback(() => setReloadKey((k) => k + 1), []);
  const handleGenerated = useCallback(
    (project: ProjectItem) => {
      saveProject(project);
      reloadPreview();
    },
    [reloadPreview, saveProject]
  );
  const {
    isGenerating,
    streamingCode,
    pendingPrompt,
    tokensPerSec,
    generate,
    stop,
  } = useAppGeneration(handleGenerated);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Load saved projects, then follow ?prompt, ?project or ?new from other pages.
  useEffect(() => {
    const search = searchParams.toString();
    if (lastHandledSearchRef.current === search) return;
    lastHandledSearchRef.current = search;
    // Only after the check: a reload while a build finishes would drop the new app.
    const stored = hydrate();

    const clearSearch = () => {
      // The effect runs again once the URL is clean; '' marks that run as handled.
      lastHandledSearchRef.current = '';
      router.replace('/studio', { scroll: false });
    };

    const queryModel = searchParams.get('model');
    const model = isValidModelId(queryModel) ? queryModel : DEFAULT_MODEL_ID;
    if (isValidModelId(queryModel)) setSelectedModel(queryModel);

    const queryPrompt = searchParams.get('prompt');
    if (queryPrompt?.trim()) {
      setPrompt(queryPrompt);
      openProject(null);
      clearSearch();
      void generate({ prompt: queryPrompt, model });
      return;
    }

    const queryProjectId = searchParams.get('project');
    if (queryProjectId && stored.some((p) => p.id === queryProjectId)) {
      openProject(queryProjectId);
      clearSearch();
      return;
    }

    if (searchParams.get('new') === '1') {
      openProject(null);
      clearSearch();
      return;
    }

    restoreLastOpened(stored);
  }, [generate, hydrate, openProject, restoreLastOpened, router, searchParams]);

  // A first build has no saved project yet, so the workbench shows a placeholder.
  const placeholderProject = useMemo(
    () =>
      createNewProject({ prompt: pendingPrompt, code: '', model: selectedModel }),
    [pendingPrompt, selectedModel]
  );

  const handleNewProject = () => {
    stop();
    openProject(null);
    setPrompt('');
    setIsFullscreen(false);
  };

  const handleRefine = (refinement: string) => {
    if (!activeProject || !activeVersion) return;
    setMobileDrawerOpen(false);
    void generate({
      prompt: refinement,
      model: selectedModel,
      project: activeProject,
      baseCode: activeVersion.code,
    });
  };

  const handleSelectVersion = (versionId: string) => {
    selectVersion(versionId);
    reloadPreview();
    setMobileDrawerOpen(false);
  };

  const projectsDialog = (
    <ProjectsDialog
      open={projectsDialogOpen}
      onOpenChange={setProjectsDialogOpen}
      projects={projects}
      activeProjectId={activeProject?.id ?? null}
      onSelectProject={openProject}
      onDeleteProject={deleteProject}
      onClearAll={() => {
        clearProjects();
        setProjectsDialogOpen(false);
      }}
    />
  );

  if (!activeProject && !isGenerating) {
    return (
      <>
        <StudioStart
          prompt={prompt}
          onPromptChange={setPrompt}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          onSubmit={() => void generate({ prompt, model: selectedModel })}
          projects={projects}
          onSelectProject={openProject}
          onOpenProjectsModal={() => setProjectsDialogOpen(true)}
        />
        {projectsDialog}
      </>
    );
  }

  const project = activeProject ?? placeholderProject;
  const version = activeVersion ?? project.versions[0];
  const code = (isGenerating && streamingCode) || activeVersion?.code || '';

  const sidebar = (
    <ProjectSidebar
      project={project}
      activeVersion={version}
      isGenerating={isGenerating}
      isFirstBuild={!activeProject}
      onSelectVersion={handleSelectVersion}
      onSubmitRefinement={handleRefine}
      onStopGeneration={stop}
    />
  );

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-background text-foreground">
      <WorkspaceToolbar
        projectTitle={project.title}
        versionNumber={version.versionNumber}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        viewport={viewport}
        onViewportChange={setViewport}
        isGenerating={isGenerating}
        code={code}
        tokensPerSec={isGenerating ? tokensPerSec : version.tokensPerSec}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
        savedProjectsCount={projects.length}
        onNewProject={handleNewProject}
        onOpenProjectsModal={() => setProjectsDialogOpen(true)}
        onReloadPreview={reloadPreview}
        onOpenNewTab={() => openHtmlInNewTab(code, project.title)}
        onDownloadHtml={() =>
          downloadHtml(code, toHtmlFilename(project.title, version.versionNumber))
        }
      />

      <div className="flex min-h-0 w-full flex-1 overflow-hidden">
        {sidebarOpen && !isFullscreen && (
          <div className="hidden h-full w-[320px] shrink-0 lg:block">
            {sidebar}
          </div>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 w-full flex-1 overflow-hidden">
            <WorkspaceStage
              activeTab={activeTab}
              code={code}
              isGenerating={isGenerating}
              viewport={viewport}
              reloadKey={reloadKey}
              onAutoFixError={(message) =>
                handleRefine(
                  `Fix this JavaScript error in the app while keeping all existing features working: "${message}"`
                )
              }
            />
          </div>

          {!isFullscreen && (
            <MobileEditBar
              versionNumber={version.versionNumber}
              isGenerating={isGenerating}
              onSubmit={handleRefine}
            />
          )}
        </main>
      </div>

      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent
          side="left"
          className="flex w-[88vw] max-w-[340px] flex-col p-0"
        >
          <SheetHeader className="border-b border-border px-4 py-3 text-left">
            <SheetTitle className="text-sm font-semibold">
              Versions &amp; Edits
            </SheetTitle>
            <SheetDescription className="sr-only">
              Switch between app versions or submit follow-up changes.
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-hidden">{sidebar}</div>
        </SheetContent>
      </Sheet>

      {projectsDialog}
    </div>
  );
}
