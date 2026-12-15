import { defineConfig } from '@playwright/test';

const url = 'http://127.0.0.1:4180/drugas-life-world/';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: url },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4180 --strictPort --bypass-lock',
    url,
    reuseExistingServer: !process.env.CI,
  },
});
