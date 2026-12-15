import { defineConfig } from 'vite';

export default defineConfig({
  base: '/drugas-life-world/',
  server: {
    watch: {
      // Unity Editor locks files under Temp/; watching them stalls Vite and Playwright e2e.
      ignored: ['**/unity/**', '**/.worktrees/**'],
    },
  },
});
