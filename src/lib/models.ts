import type { GroqModelConfig, GroqModelId } from './types';

const DEFAULT_MODEL: GroqModelConfig = {
  id: 'openai/gpt-oss-120b',
  name: 'GPT-OSS 120B',
  provider: 'OpenAI',
  badge: 'Flagship · Best Quality',
  speed: '~500 tok/s',
  description:
    'Flagship 120B open-weight reasoning model. Best for rich UI design, complex interactive logic, and complete single-file apps.',
  maxCompletionTokens: 32768,
};

export const DEFAULT_MODEL_ID: GroqModelId = DEFAULT_MODEL.id;

export const GROQ_MODELS: readonly GroqModelConfig[] = [
  DEFAULT_MODEL,
  {
    id: 'qwen/qwen3.8-27b',
    name: 'Qwen 3.8 27B',
    provider: 'Alibaba Cloud',
    badge: 'Frontend & Design',
    speed: '~450 tok/s',
    description:
      'Frontend specialist with sharp layouts, clean CSS styling, and responsive component structure.',
    maxCompletionTokens: 16384,
  },
  {
    id: 'openai/gpt-oss-20b',
    name: 'GPT-OSS 20B',
    provider: 'OpenAI',
    badge: 'Ultra-Fast Turbo',
    speed: '~1,000 tok/s',
    description:
      'Lightning-fast 20B model for rapid prototyping, quick iterations, and instant UI previews.',
    maxCompletionTokens: 32768,
  },
] as const;

export const FALLBACK_MODELS: readonly GroqModelId[] = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
] as const;

export function isValidModelId(model?: string | null): model is GroqModelId {
  return Boolean(model && GROQ_MODELS.some((m) => m.id === model));
}

export function getModelConfig(modelId?: string | null): GroqModelConfig {
  return GROQ_MODELS.find((m) => m.id === modelId) ?? DEFAULT_MODEL;
}
