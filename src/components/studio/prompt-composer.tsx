'use client';

import { ArrowUp, Loader2, Square, Wand2 } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { readApiError, readStringField } from '@/lib/api-client';
import type { GroqModelId } from '@/lib/types';
import { ModelPicker } from './model-picker';
import { VoiceRecorderButton } from './voice-recorder-button';

interface PromptComposerProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  selectedModel: GroqModelId;
  onModelChange: (model: GroqModelId) => void;
  isGenerating: boolean;
  onSubmit: () => void;
  onStop?: () => void;
  placeholder?: string;
}

export function PromptComposer({
  prompt,
  onPromptChange,
  selectedModel,
  onModelChange,
  isGenerating,
  onSubmit,
  onStop,
  placeholder = 'Describe an app to build — e.g. "A personal expense tracker with category budgets and charts"',
}: PromptComposerProps) {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const { toast } = useToast();

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && prompt.trim()) {
        onSubmit();
      }
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim() || prompt.trim().length < 3) {
      toast({
        variant: 'destructive',
        title: 'Type a short idea first',
        description: 'Write a few words first so AI can expand your prompt.',
      });
      return;
    }

    setIsEnhancing(true);
    try {
      const res = await fetch('/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, 'Failed to improve prompt.'));
      }
      const enhancedPrompt = await readStringField(res, 'enhancedPrompt');
      if (enhancedPrompt) onPromptChange(enhancedPrompt);
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not improve prompt',
        description: err instanceof Error ? err.message : 'Request failed.',
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    onPromptChange(prompt.trim() ? `${prompt.trim()} ${transcript}` : transcript);
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-card shadow-sm transition-all focus-within:border-foreground/30 focus-within:shadow-md">
      <div className="px-4 pt-3.5 pb-2">
        <textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={3}
          disabled={isGenerating}
          className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60"
          aria-label="App description"
        />
      </div>

      {/* Bottom Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <ModelPicker
            selectedModel={selectedModel}
            onModelChange={onModelChange}
            disabled={isGenerating}
          />

          <button
            type="button"
            onClick={handleEnhancePrompt}
            disabled={isGenerating || isEnhancing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
            title="Rewrite short idea into a detailed prompt"
          >
            {isEnhancing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground" />
            ) : (
              <Wand2 className="h-3.5 w-3.5" />
            )}
            <span>{isEnhancing ? 'Enhancing...' : 'Enhance'}</span>
          </button>
        </div>

        {/* Right: Mic + Generate */}
        <div className="flex items-center gap-1.5 ml-auto">
          <VoiceRecorderButton
            onTranscript={handleVoiceTranscript}
            disabled={isGenerating}
          />

          {isGenerating && onStop ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-destructive px-3.5 text-xs font-medium text-destructive-foreground transition-opacity hover:opacity-90"
            >
              <Square className="h-2.5 w-2.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={isGenerating || !prompt.trim()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-30"
            >
              <span>Generate</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
