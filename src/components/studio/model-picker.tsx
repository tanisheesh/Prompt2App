'use client';

import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { GROQ_MODELS, getModelConfig } from '@/lib/models';
import type { GroqModelId } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ModelPickerProps {
  selectedModel: GroqModelId;
  onModelChange: (model: GroqModelId) => void;
  disabled?: boolean;
  className?: string;
}

export function ModelPicker({
  selectedModel,
  onModelChange,
  disabled = false,
  className,
}: ModelPickerProps) {
  const activeModel = getModelConfig(selectedModel);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          type="button"
          disabled={disabled}
          aria-label={`AI model: ${activeModel.name}`}
          className={cn(
            'inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-secondary/40 px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50',
            className
          )}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
          <span>{activeModel.name}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="w-[260px] rounded-xl p-1.5"
      >
        {GROQ_MODELS.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => onModelChange(model.id)}
            className="flex cursor-pointer items-start justify-between gap-3 rounded-lg px-2.5 py-2"
          >
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {model.name}
                </span>
                <span className="rounded bg-secondary px-1.5 py-0.5 font-code text-[10px] text-muted-foreground">
                  {model.speed}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {model.badge}
              </span>
            </div>
            {model.id === selectedModel && (
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
