// End-to-end journey through the built app, with screenshots at common phone, tablet and desktop sizes.
// Run: npm run build && npm run e2e   (screenshots land in e2e-screenshots/, which is not committed)
import { defineConfig, devices } from '@playwright/test'

const sizes = {
  'iphone-se': { width: 375, height: 667 },
  'iphone-large': { width: 430, height: 932 },
  pixel: { width: 412, height: 915 },
  ipad: { width: 820, height: 1180 },
  desktop: { width: 1280, height: 800 },
}

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  timeout: 120_000,
  // Lazy-loaded screens can take a moment on a cold, busy machine
  expect: { timeout: 15_000 },
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    serviceWorkers: 'allow',
  },
  projects: Object.entries(sizes).map(([name, viewport]) => ({
    name,
    use: {
      ...devices['Desktop Chrome'],
      viewport,
      hasTouch: name !== 'desktop',
      isMobile: name !== 'desktop' && name !== 'ipad' ? true : undefined,
      deviceScaleFactor: name === 'desktop' ? 1 : 2,
    },
  })),
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
})
