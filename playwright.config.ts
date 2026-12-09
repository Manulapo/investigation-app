import { defineConfig } from '@playwright/test'

const origin = 'http://127.0.0.1:4173'
const baseURL = `${origin}/investigation-app/`

export default defineConfig({
  testDir: './e2e',
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort --outDir .playwright-dist',
    url: baseURL
  }
})
