import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.browser.benchmark.ts'],
    reporters: ['verbose'],
    testTimeout: 120_000,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: {
          channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome',
        },
      }),
      instances: [{browser: 'chromium'}],
    },
  },
});
