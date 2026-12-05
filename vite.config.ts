import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  // The production site lives at https://itaipendler.github.io/Pathways/
  base: command === 'build' ? '/Pathways/' : '/',
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}));
