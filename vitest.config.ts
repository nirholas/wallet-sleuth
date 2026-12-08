import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const coreSrc = (file: string) => fileURLToPath(new URL(`./packages/core/src/${file}`, import.meta.url));

export default defineConfig({
  // Resolve the workspace core package from source so `npm test` works on a fresh
  // clone, before anything has been built into packages/core/dist.
  resolve: {
    alias: [
      { find: /^@wallet-sleuth\/core\/types$/, replacement: coreSrc('types.ts') },
      { find: /^@wallet-sleuth\/core$/, replacement: coreSrc('index.ts') },
    ],
  },
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/*/test/**/*.test.ts', 'test/**/*.test.ts'],
    // Live tests hit real public endpoints. They are opt-in so the default suite is deterministic
    // and runs offline.
    exclude: ['**/node_modules/**', '**/dist/**', ...(process.env.SLEUTH_LIVE ? [] : ['test/live/**'])],
    environment: 'node',
    testTimeout: process.env.SLEUTH_LIVE ? 300_000 : 15_000,
    hookTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['packages/core/src/**', 'apps/api/src/**'],
      reporter: ['text', 'html'],
    },
  },
});
