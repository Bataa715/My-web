import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  // Keep Vitest's cache in the one root node_modules instead of creating web/node_modules.
  cacheDir: path.resolve(__dirname, '../node_modules/.vite'),
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
