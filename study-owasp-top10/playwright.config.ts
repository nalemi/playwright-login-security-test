// Config isolada só para os specs de estudo desta pasta — não interfere
// com o playwright.config.ts principal (que aponta para a demo-app).
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  timeout: 30_000,
  reporter: 'list',
  workers: 1,
})
