/**
 * 11. Poids et vitesse — AVERTISSEMENTS seulement, jamais d'échec :
 * poids total de chaque page, images de plus de 300 Ko, formats d'image
 * autres que WebP/AVIF (SVG et icônes exceptés), et sur la production un
 * passage Lighthouse mobile sur /ar, /fr, /ar/services et /ar/contact.
 */
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { test } from '@playwright/test';

import { BASE, DEMOS, EST_PROD, LANGUES, avertir, defilerTout, nomPage, ouvrir, pagesSite, seulementProjet } from './outils/site';

const executer = promisify(execFile);
const ko = (o: number) => `${Math.round(o / 1024)} Ko`;

for (const chemin of [...LANGUES.flatMap((l) => pagesSite(l)), ...DEMOS.filter((d) => !d.includes('/p/') || d.endsWith('rose-de-blida'))]) {
  test(`${nomPage(chemin)} — poids de la page et des images`, async ({ page }, testInfo) => {
    seulementProjet(testInfo, 'mobile');
    const types = new Map<string, string>();
    page.on('response', (r) => types.set(r.url(), r.headers()['content-type'] ?? ''));
    await ouvrir(page, chemin, 1000);
    await defilerTout(page);
    await page.waitForTimeout(1500);
    const mesures = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      return {
        total: (nav?.transferSize ?? 0) + res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0),
        images: res.filter((r) => r.initiatorType === 'img' || /\.(png|jpe?g|webp|avif|gif)(\?|$)/i.test(r.name) || r.name.includes('/_next/image')).map((r) => ({ url: r.name, taille: r.encodedBodySize || r.transferSize })),
      };
    });
    testInfo.annotations.push({ type: 'mesure', description: `${chemin} : ${ko(mesures.total)}` });
    if (mesures.total > 2_000_000) avertir(testInfo, `${chemin} : page lourde, ${ko(mesures.total)} transférés (seuil indicatif 2 000 Ko)`);
    for (const i of mesures.images) {
      const nom = decodeURIComponent(i.url.replace(BASE, '')).slice(0, 110);
      if (i.taille > 300 * 1024) avertir(testInfo, `${chemin} : image de ${ko(i.taille)} (> 300 Ko) — ${nom}`);
      const type = types.get(i.url) ?? '';
      if (type && !/webp|avif|svg|icon/.test(type)) avertir(testInfo, `${chemin} : image en ${type.split(';')[0]} (WebP/AVIF conseillé) — ${nom}`);
    }
  });
}

test('Lighthouse mobile sur la production', async ({}, testInfo) => {
  seulementProjet(testInfo, 'ordinateur');
  test.skip(!EST_PROD, 'Lighthouse : sur la production seulement (npm run test:prod)');
  test.setTimeout(600_000);
  const cli = path.join(__dirname, '..', 'node_modules', 'lighthouse', 'cli', 'index.js');
  for (const c of ['/ar', '/fr', '/ar/services', '/ar/contact']) {
    try {
      const { stdout } = await executer(process.execPath, [
        cli, `${BASE}${c}`,
        '--quiet', '--output=json', '--output-path=stdout',
        '--only-categories=performance,accessibility,best-practices,seo',
        '--chrome-path=C:/Program Files/Google/Chrome/Application/chrome.exe',
        '--chrome-flags=--headless=new',
      ], { timeout: 140_000, maxBuffer: 50_000_000 });
      const j = JSON.parse(stdout);
      const s = (k: string) => Math.round((j.categories[k]?.score ?? 0) * 100);
      testInfo.annotations.push({ type: 'lighthouse', description: `| ${c} | ${s('performance')} | ${s('accessibility')} | ${s('best-practices')} | ${s('seo')} |` });
      if (s('performance') < 90) avertir(testInfo, `Lighthouse ${c} : performance ${s('performance')} (< 90)`);
    } catch (e) {
      avertir(testInfo, `Lighthouse ${c} : mesure impossible (${(e as Error).message.slice(0, 120)})`);
    }
  }
});
