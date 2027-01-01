'use client';

import type { GroqModelId, ProjectItem } from '@/lib/types';
import { PromptComposer } from './prompt-composer';
import { SavedAppSummary, savedAppTileClass } from './saved-app-summary';
import { StarterTemplates } from './starter-templates';
import { StudioHeader } from './studio-header';

const VISIBLE_PROJECTS = 4;

interface StudioStartProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
  selectedModel: GroqModelId;
  onModelChange: (model: GroqModelId) => void;
  onSubmit: () => void;
  projects: ProjectItem[];
  onSelectProject: (id: string) => void;
  onOpenProjectsModal: () => void;
}

/** Empty studio: describe a new app or reopen a saved one. */
export function StudioStart({
  prompt,
  onPromptChange,
  selectedModel,
  onModelChange,
  onSubmit,
  projects,
  onSelectProject,
  onOpenProjectsModal,
}: StudioStartProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-background text-foreground">
      <StudioHeader
        savedProjectsCount={projects.length}
        onOpenProjectsModal={onOpenProjectsModal}
      />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-2xl">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
              What do you want to build?
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Describe your app idea in plain English. Preview it live and
              download the HTML.
            </p>
          </div>

          <PromptComposer
            prompt={prompt}
            onPromptChange={onPromptChange}
            selectedModel={selectedModel}
            onModelChange={onModelChange}
            isGenerating={false}
            onSubmit={onSubmit}
          />

          <div className="mt-4">
            <StarterTemplates
              onSelectTemplate={(template) => onPromptChange(template.prompt)}
            />
          </div>

          {projects.length > 0 && (
            <section className="mt-12">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-medium text-muted-foreground">
                  Saved in Studio
                </h2>
                {projects.length > VISIBLE_PROJECTS && (
                  <button
                    type="button"
                    onClick={onOpenProjectsModal}
                    className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    View all ({projects.length})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {projects.slice(0, VISIBLE_PROJECTS).map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className={savedAppTileClass}
                  >
                    <SavedAppSummary project={project} />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
