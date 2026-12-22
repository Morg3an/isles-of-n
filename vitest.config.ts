import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    exclude: ['node_modules/**', '.next/**', '_reference/**', 'tests/e2e/**'],
    // The slowest tests take 3 seconds alone, and `check` runs three other tools beside them.
    testTimeout: 20_000,
  },
});
