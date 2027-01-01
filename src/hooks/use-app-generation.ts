'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { streamGeneration } from '@/lib/generation-client';
import { appendVersionToProject, createNewProject } from '@/lib/storage';
import type { GroqModelId, ProjectItem } from '@/lib/types';

export interface GenerationRequest {
  prompt: string;
  model: GroqModelId;
  /** Set both to refine an existing app instead of starting a new one. */
  project?: ProjectItem;
  baseCode?: string;
}

/** Runs one streaming build at a time and hands the finished project to `onComplete`. */
export function useAppGeneration(onComplete: (project: ProjectItem) => void) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingCode, setStreamingCode] = useState('');
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [tokensPerSec, setTokensPerSec] = useState<number | undefined>();
  const controllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setIsGenerating(false);
    setStreamingCode('');
    setPendingPrompt('');
    setTokensPerSec(undefined);
  }, []);

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    reset();
  }, [reset]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const generate = useCallback(
    async ({ prompt, model, project, baseCode }: GenerationRequest) => {
      const trimmedPrompt = prompt.trim();
      if (!trimmedPrompt) return;

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      reset();
      setIsGenerating(true);
      setPendingPrompt(trimmedPrompt);

      try {
        const result = await streamGeneration({
          prompt: trimmedPrompt,
          model,
          currentCode: baseCode,
          signal: controller.signal,
          onProgress: (html, speed) => {
            setStreamingCode(html);
            if (speed !== undefined) setTokensPerSec(speed);
          },
        });
        const version = {
          prompt: trimmedPrompt,
          code: result.html,
          model: result.model,
          durationMs: result.durationMs,
          tokensPerSec: result.tokensPerSec,
        };
        onComplete(
          project
            ? appendVersionToProject(project, version)
            : createNewProject(version)
        );
      } catch (err) {
        if (controller.signal.aborted) return;
        toast({
          variant: 'destructive',
          title: 'Generation failed',
          description:
            err instanceof Error
              ? err.message
              : 'Something went wrong while generating your app.',
        });
      } finally {
        if (controllerRef.current === controller) reset();
      }
    },
    [onComplete, reset]
  );

  return {
    isGenerating,
    streamingCode,
    pendingPrompt,
    tokensPerSec,
    generate,
    stop,
  };
}
