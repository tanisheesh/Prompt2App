'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PromptComposer } from '@/components/studio/prompt-composer';
import {
  SavedAppSummary,
  savedAppTileClass,
} from '@/components/studio/saved-app-summary';
import { StarterTemplates } from '@/components/studio/starter-templates';
import { useSavedProjects } from '@/hooks/use-saved-projects';
import { useLaunch } from './launch-provider';

export function HeroComposer() {
  const [prompt, setPrompt] = useState('');
  const { selectedModel, setSelectedModel, launch } = useLaunch();
  const savedProjects = useSavedProjects();

  return (
    <>
      <div className="mx-auto mt-8 max-w-2xl">
        <PromptComposer
          prompt={prompt}
          onPromptChange={setPrompt}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          isGenerating={false}
          onSubmit={() => launch(prompt)}
        />
        <div className="mt-3.5">
          <StarterTemplates
            onSelectTemplate={(template) => setPrompt(template.prompt)}
          />
        </div>
      </div>

      {savedProjects.length > 0 && (
        <div className="mx-auto mt-10 max-w-2xl">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-medium text-muted-foreground">
              Continue in Studio
            </h2>
            <Link
              href="/studio"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Open Studio →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {savedProjects.slice(0, 2).map((project) => (
              <Link
                key={project.id}
                href={`/studio?project=${encodeURIComponent(project.id)}`}
                className={savedAppTileClass}
              >
                <SavedAppSummary project={project} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
