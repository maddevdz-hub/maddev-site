/**
 * Rend les trois directions de design sur la même cible, pour comparaison.
 *   node scripts/social/genere-concepts.mjs
 * Sortie : posts/_directions/<vue>.png
 */
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_directions');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serveur() {
  return new Promise((resolve) => {
    const s = http.createServer(async (req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
      const abs = path.resolve(RACINE, rel);
      if (!abs.startsWith(RACINE)) { res.writeHead(403).end(); return; }
      try {
        const corps = await fs.readFile(abs);
        res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] ?? 'application/octet-stream' });
        res.end(corps);
      } catch { res.writeHead(404).end(); }
    });
    s.listen(0, '127.0.0.1', () => resolve({ s, port: s.address().port }));
  });
}

const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
const cible = donnees.categories.find((c) => c.id === '02-vente-en-ligne');
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;

await fs.mkdir(SORTIE, { recursive: true });
const { s, port } = await serveur();
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/scripts/social/concepts.html`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

for (const vue of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2']) {
  await page.evaluate((d) => window.rendu(d), { vue, logo, nom: cible.nom, service: cible.service });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(80);
  await page.locator('.toile').screenshot({ path: path.join(SORTIE, `${vue}.png`) });
  console.log(`posts/_directions/${vue}.png`);
}

await navigateur.close();
s.close();
