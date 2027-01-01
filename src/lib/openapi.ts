import { z } from 'zod';
import { GROQ_MODELS } from './models';
import { EnhanceRequestSchema, GenerateRequestSchema } from './schemas';

function errorResponse(description: string) {
  return {
    description,
    content: {
      'application/json': { schema: { $ref: '#/components/schemas/Error' } },
    },
  };
}

const INVALID_INPUT = errorResponse('The request failed validation.');
const RATE_LIMITED = {
  ...errorResponse('Too many requests from this client.'),
  headers: {
    'Retry-After': {
      description: 'Seconds to wait before the next request.',
      schema: { type: 'integer' },
    },
  },
};
const CLIENT_CLOSED = {
  description: 'The client closed the connection. No body.',
};
const NOT_CONFIGURED = errorResponse('The server has no Groq API key.');
const UPSTREAM_FAILED = errorResponse('The AI provider did not answer.');

const HEALTH_SCHEMA = {
  type: 'object',
  required: ['status', 'service', 'uptimeSeconds', 'timestamp', 'checks'],
  properties: {
    status: { type: 'string', enum: ['ok', 'degraded'] },
    service: { type: 'string' },
    uptimeSeconds: { type: 'integer' },
    timestamp: { type: 'string', format: 'date-time' },
    checks: {
      type: 'object',
      additionalProperties: { type: 'string', enum: ['ok', 'error'] },
    },
  },
};

function jsonObject(property: string) {
  return {
    'application/json': {
      schema: {
        type: 'object',
        required: [property],
        properties: { [property]: { type: 'string' } },
      },
    },
  };
}

export const OPENAPI_SPEC = {
  openapi: '3.1.0',
  info: {
    title: 'Prompt2App API',
    version: '2.1',
    description:
      'Generate and refine single-file web apps from prompts. No authentication; requests are rate limited per client IP.',
    license: { name: 'GPL-3.0', identifier: 'GPL-3.0-only' },
    contact: { name: 'Tanish Poddar', url: 'https://tanisheesh.in' },
  },
  servers: [{ url: '/', description: 'Current deployment' }],
  tags: [
    { name: 'Apps', description: 'Generate apps and improve prompts' },
    { name: 'Voice', description: 'Speech to text' },
    { name: 'Health', description: 'Service status' },
  ],
  components: {
    schemas: {
      Error: {
        type: 'object',
        required: ['error'],
        properties: { error: { type: 'string' } },
      },
      GenerateRequest: z.toJSONSchema(GenerateRequestSchema, { io: 'input' }),
      EnhanceRequest: z.toJSONSchema(EnhanceRequestSchema, { io: 'input' }),
      Health: HEALTH_SCHEMA,
    },
  },
  paths: {
    '/api/generate': {
      post: {
        tags: ['Apps'],
        summary: 'Generate or refine an app',
        description: `Streams one complete HTML document as plain text. Send \`currentCode\` to refine an existing app. Limit: 10 requests per minute. Models: ${GROQ_MODELS.map((m) => `\`${m.id}\``).join(', ')}. An unknown model falls back to the default.`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/GenerateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'HTML document, streamed while it is written.',
            headers: {
              'X-Model-Used': {
                description: 'Model that answered after any fallback.',
                schema: { type: 'string' },
              },
            },
            content: { 'text/plain': { schema: { type: 'string' } } },
          },
          '400': INVALID_INPUT,
          '429': RATE_LIMITED,
          '499': CLIENT_CLOSED,
          '500': NOT_CONFIGURED,
          '502': UPSTREAM_FAILED,
        },
      },
    },
    '/api/enhance': {
      post: {
        tags: ['Apps'],
        summary: 'Turn a short idea into a detailed prompt',
        description: 'Limit: 20 requests per minute.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/EnhanceRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'The improved prompt.',
            content: jsonObject('enhancedPrompt'),
          },
          '400': INVALID_INPUT,
          '429': RATE_LIMITED,
          '499': CLIENT_CLOSED,
          '500': NOT_CONFIGURED,
          '502': UPSTREAM_FAILED,
        },
      },
    },
    '/api/transcribe': {
      post: {
        tags: ['Voice'],
        summary: 'Transcribe a voice recording',
        description:
          'Accepts one audio file from 300 bytes to 15 MB. Limit: 10 requests per minute.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['audio'],
                properties: {
                  audio: {
                    type: 'string',
                    contentMediaType: 'application/octet-stream',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'The recognized text.',
            content: jsonObject('text'),
          },
          '400': INVALID_INPUT,
          '413': errorResponse('The recording is larger than 15 MB.'),
          '429': RATE_LIMITED,
          '499': CLIENT_CLOSED,
          '500': NOT_CONFIGURED,
          '502': UPSTREAM_FAILED,
        },
      },
    },
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Service status',
        responses: {
          '200': {
            description: 'Everything needed to serve requests is in place.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Health' },
              },
            },
          },
          '503': {
            description: 'A check failed.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Health' },
              },
            },
          },
        },
      },
    },
  },
};
