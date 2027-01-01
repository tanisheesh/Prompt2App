import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

function fromRoot(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

export default defineConfig({
  resolve: {
    alias: {
      '@': fromRoot('./src'),
      // The real package throws outside a React Server Components build.
      'server-only': fromRoot('./tests/server-only-stub.ts'),
    },
  },
  test: {
    environment: 'node',
    pool: 'threads',
    include: ['tests/{unit,api}/**/*.test.ts'],
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
