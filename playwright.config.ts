import { defineConfig } from '@playwright/test';

/**
 * Suite de tests du site entier — voir tests/LISEZMOI.md.
 *
 *   npm run test:site                 # local, http://localhost:3000
 *   npm run test:prod                 # https://maddev-site.vercel.app
 *   npm run test:apercu -- <url>      # un déploiement d'aperçu
 *
 * Chrome déjà installé sur le poste (channel 'chrome') : aucun navigateur
 * n'est téléchargé. Trois projets — téléphone, tablette, ordinateur — et
 * chaque test qui dépend de la langue tourne en arabe et en français.
 */
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

// Aperçus Vercel protégés : jeton de contournement facultatif.
const contournement = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.ts$/,
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: Number(process.env.TEST_WORKERS ?? 4),
  retries: 0,
  outputDir: 'tests/resultats',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'tests/rapport-html', open: 'never' }],
    ['./tests/outils/rapporteur-fr.ts'],
  ],
  use: {
    baseURL: BASE_URL,
    channel: 'chrome',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    navigationTimeout: 120_000,
    actionTimeout: 20_000,
    extraHTTPHeaders: contournement
      ? { 'x-vercel-protection-bypass': contournement, 'x-vercel-set-bypass-cookie': 'true' }
      : undefined,
  },
  projects: [
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    },
    {
      name: 'tablette',
      use: { viewport: { width: 768, height: 1024 }, hasTouch: true },
    },
    {
      name: 'ordinateur',
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
});
