// vitest.config.js or vite.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    testTimeout: 10000, // Set global timeout to 10 seconds
  },
});