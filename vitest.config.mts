import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.browser.test.ts'],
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
