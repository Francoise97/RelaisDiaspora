import { defineConfig } from '@playwright/test'

// PrÃ©requis backend : docker compose up -d (API sur http://localhost:8080)
// Le serveur Vite est lancÃ© automatiquement par Playwright (webServer ci-dessous).
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: { baseURL: 'http://localhost:5173', trace: 'on-first-retry' },
  webServer: {
    command: 'cmd /c npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
