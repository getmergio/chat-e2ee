// Screen tests for the React app in client/ (added by Mergio). They run in jsdom, a pretend
// browser inside Node. The backend's and the SDK's own tests still run with Jest (npm test).
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@chat-e2ee/service': path.resolve(__dirname, 'client/tests/support/fakeChatService.ts') },
  },
  define: { 'process.env.CHATE2EE_API_URL': '""' },
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost:5173' } },
    include: ['client/tests/**/*.test.{ts,tsx}'],
    setupFiles: ['client/tests/support/setup.ts'],
    css: false,
    testTimeout: 30_000, // slow laptops
    hookTimeout: 30_000,
  },
});
