import { z } from 'zod';

export const GenerateRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(2, 'Prompt must be at least 2 characters long.')
    .max(12_000, 'Prompt exceeds the 12,000 character limit.'),
  model: z.string().max(100).optional(),
  currentCode: z
    .string()
    .max(250_000, 'Current code is too large to refine in a single request.')
    .optional(),
});

export const EnhanceRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(2, 'Please enter a short idea first to enhance.')
    .max(4_000, 'Only ideas up to 4,000 characters can be enhanced.'),
});

export const MIN_AUDIO_BYTES = 300;
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
