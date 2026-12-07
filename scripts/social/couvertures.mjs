/**
 * Les images de couverture des vidéos.
 *
 *   npm run couvertures
 *
 * Pourquoi ce script existe. Dans les reels comme dans la publicité, le
 * texte se dévoile et le téléphone monte : à t = 0 l'image est donc
 * presque vide, par construction. Or Facebook et Instagram prennent la
 * PREMIÈRE image comme couverture par défaut. Le fil montre alors un
 * rectangle noir, et personne ne s'arrête sur un rectangle noir.
 *
 * On rend donc une image fixe au moment où l'accroche est entièrement
 * lisible, et c'est elle qu'on téléverse comme couverture au moment de
 * publier. Elle sort du gabarit, pas de la vidéo : c'est un PNG net, sans
 * les artefacts de la compression H.264.
 *
 * Sortie : posts/<id>/couverture.png
 *          posts/_pub/vendeurs-916-couverture.png et -45-
 */
import { chromium } from '@playwright/test';
import QRCode from 'qrcode';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMATS, prepareScene, serveur } from './scene-pub.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts');

/* Les instants choisis. Dans le reel, l'accroche, son pictogramme et sa
   phrase sont tous posés à 2,0 s et ne commencent à sortir qu'à 3,4 s.
   Dans la publicité, le premier plan est entier à 2,4 s. */
const INSTANT_REEL = 2.4;
const INSTANT_PUB = 2.4;

const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;
const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
  type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
});

const { s, port } = await serveur(RACINE);
const navigateur = await chromium.launch({ channel: 'chrome' });

// ── Les quatorze reels ────────────────────────────────────────────────
const page = await navigateur.newPage({
  viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1,
});
await page.goto(`http://127.0.0.1:${port}/scripts/social/reel.html`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

for (const cat of donnees.categories) {
  await page.evaluate((d) => window.prepare(d), {
    marque: donnees.marque, slide3: donnees.slide3, categorie: cat, qr, logo,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((t) => window.image(t), INSTANT_REEL);
  const dest = path.join(SORTIE, cat.id, 'couverture.png');
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await page.screenshot({ path: dest, animations: 'disabled' });
  console.log(`${cat.id.padEnd(22)} couverture.png`);
}
await page.close();

// ── La publicité, les deux formats ────────────────────────────────────
for (const format of Object.values(FORMATS)) {
  const scene = await prepareScene({ navigateur, port, racine: RACINE, format: format.cle });
  await scene.page.evaluate((t) => window.image(t), INSTANT_PUB);
  const dest = path.join(SORTIE, '_pub', `vendeurs-${format.cle}-couverture.png`);
  await scene.page.screenshot({ path: dest, animations: 'disabled' });
  await scene.page.close();
  console.log(`vendeurs-${format.cle}        couverture.png  ${format.largeur} × ${format.hauteur}`);
}

await navigateur.close();
s.close();
console.log(`\n${donnees.categories.length + 2} couvertures. Téléversez-les à la publication :`
  + '\nla première image des vidéos est vide par construction, et les plateformes en font un carré noir.');
