import 'server-only';
import Groq from 'groq-sdk';

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      'GROQ_API_KEY is not configured. Add GROQ_API_KEY to your .env.local file.'
    );
    this.name = 'MissingApiKeyError';
  }
}

let cachedGroqClient: Groq | null = null;
let cachedApiKey = '';

function readApiKey(): string {
  return process.env.GROQ_API_KEY?.trim() ?? '';
}

export function isGroqConfigured(): boolean {
  return readApiKey().length > 0;
}

export function getGroqClient(): Groq {
  const apiKey = readApiKey();
  if (!apiKey) {
    throw new MissingApiKeyError();
  }

  if (!cachedGroqClient || cachedApiKey !== apiKey) {
    cachedGroqClient = new Groq({
      apiKey,
      maxRetries: 2,
      timeout: 55_000,
    });
    cachedApiKey = apiKey;
  }

  return cachedGroqClient;
}
