import { defineConfig } from '@playwright/test'

// Prérequis : le site tourne (npm run dev) sur http://localhost:5173
// et le backend tourne (docker compose up -d) sur http://localhost:8080.
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: { baseURL: 'http://localhost:5173', trace: 'on-first-retry' },
})
