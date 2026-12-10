import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

// Por padrão a suíte roda contra a demo-app local (subida automaticamente
// pelo webServer abaixo). Para apontar para outro sistema, defina BASE_URL
// (e, se preciso, as rotas em domain/login/loginRoutes.ts) no .env.
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const usarDemoApp = !process.env.BASE_URL

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list'], ['./utils/reporters/relatorioResumo.ts']],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: usarDemoApp
    ? {
        command: 'node demo-app/server.mjs',
        url: `${BASE_URL}/login`,
        reuseExistingServer: !process.env.CI,
        timeout: 15_000,
      }
    : undefined,
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
