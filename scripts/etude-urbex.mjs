/**
 * Images de l'étude de cas URBEX (/fr|ar/etudes-de-cas/urbex).
 *
 *     npm run etude:urbex
 *
 * 1. Captures : reprend les captures 390 px du dossier de la proposition
 *    (../urbex-proposition/design/captures/), les réduit à 600 px de large
 *    (cadre téléphone affiché à ~300 px, densité 2) et les écrit en WebP
 *    dans public/etudes-de-cas/urbex/.
 * 2. QR codes : deux SVG, vers la démo et vers la démo ?table=1 (bibliothèque
 *    `qrcode`, déjà dépendance du site). Fichiers fixes : rien n'est
 *    calculé au chargement de la page.
 *
 * Le script s'arrête si une source manque : une capture absente ne doit pas
 * laisser une page avec un cadre vide.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import QRCode from 'qrcode';
import sharp from 'sharp';

const PROPOSITION = resolve(process.env.URBEX_DIR ?? '../urbex-proposition');
const SOURCES = resolve(PROPOSITION, 'design/captures');
const SORTIE = resolve('public/etudes-de-cas/urbex');
export const DEMO = 'https://carte-bba-p7.vercel.app';

/** Nom publié → capture source. */
const CAPTURES = {
  'accueil': 'en-ligne/1-accueil.png',
  'modes': 'en-ligne/2-modes-et-onglets.png',
  'filtres': 'en-ligne/3-pizzas-urbex-filtres.png',
  'un-geste': 'en-ligne/4-ajout-un-geste.png',
  'configuration': 'en-ligne/5-configuration.png',
  'recu-quartier': 'en-ligne/6-recu-quartier.png',
  'envoi-whatsapp': 'en-ligne/7-envoi-whatsapp.png',
  'etoiles': 'en-ligne/8-etoiles-gerant.png',
  'table': 'en-ligne/table-1.png',
  'a-emporter': 'etape3b/09-emporter-retrait.png',
};

mkdirSync(SORTIE, { recursive: true });

for (const [nom, source] of Object.entries(CAPTURES)) {
  const chemin = resolve(SOURCES, source);
  if (!existsSync(chemin)) throw new Error(`Capture introuvable : ${chemin}`);
  const info = await sharp(chemin)
    .resize({ width: 600 })
    .webp({ quality: 78, effort: 6 })
    .toFile(resolve(SORTIE, `${nom}.webp`));
  console.log(`✓ ${nom}.webp  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} Ko`);
}

for (const [nom, url] of [['qr-demo', DEMO], ['qr-table-1', `${DEMO}/?table=1`]]) {
  const svg = await QRCode.toString(url, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    color: { dark: '#0e0f14', light: '#ffffff' },
  });
  writeFileSync(resolve(SORTIE, `${nom}.svg`), svg);
  console.log(`✓ ${nom}.svg  → ${url}`);
}
