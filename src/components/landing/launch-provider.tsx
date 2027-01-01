'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_MODEL_ID } from '@/lib/models';
import type { GroqModelId } from '@/lib/types';

interface LaunchContextValue {
  selectedModel: GroqModelId;
  setSelectedModel: (model: GroqModelId) => void;
  launch: (prompt: string) => void;
}

const LaunchContext = createContext<LaunchContextValue | null>(null);

/** Shares the chosen model between the composer and the example list. */
export function LaunchProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [selectedModel, setSelectedModel] =
    useState<GroqModelId>(DEFAULT_MODEL_ID);

  const launch = useCallback(
    (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      const params = new URLSearchParams({
        prompt: trimmed,
        model: selectedModel,
      });
      router.push(`/studio?${params.toString()}`);
    },
    [router, selectedModel]
  );

  const value = useMemo(
    () => ({ selectedModel, setSelectedModel, launch }),
    [selectedModel, launch]
  );

  return (
    <LaunchContext.Provider value={value}>{children}</LaunchContext.Provider>
  );
}

export function useLaunch(): LaunchContextValue {
  const value = useContext(LaunchContext);
  if (!value) throw new Error('useLaunch must be used inside LaunchProvider.');
  return value;
}
