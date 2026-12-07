/**
 * Génère les reels verticaux — Instagram / Facebook, 1080 × 1920.
 *
 *   npm run reels                 # les quatorze
 *   npm run reels -- 02 04        # seulement ces cibles (préfixe du dossier)
 *
 * Méthode : le gabarit scripts/social/reel.html expose window.image(t). On
 * photographie la page image par image à 25 i/s — rien n'est laissé à une
 * animation CSS ni à l'horloge du navigateur, donc aucune image n'est sautée
 * et deux exécutions donnent exactement la même vidéo. ffmpeg assemble
 * ensuite en MP4 H.264, le format qu'Instagram et Facebook attendent.
 *
 * Le son vient de scripts/social/bande-son.mjs : une musique calculée ici,
 * sans emprunt ni licence, à 120 à la minute. Les accords changent à 4 et
 * 8 s, les coupes du gabarit tombent à 3,9 et 8,2 s — un dixième de seconde
 * d'écart ne s'entend pas, et le montage reste sur la grille. Si vous
 * préférez un titre du catalogue d'Instagram au moment de publier, posez-le
 * par-dessus : l'application remplace alors cette piste.
 *
 * Sortie : posts/<id>/reel.mp4
 */
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import QRCode from 'qrcode';
import ffmpeg from 'ffmpeg-static';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTITIONS, composeBandeSon, wav16 } from './bande-son.mjs';

const executer = promisify(execFile);
const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts');
const IPS = 25;

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.png': 'image/png', '.svg': 'image/svg+xml' };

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
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;
const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
  type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
});

const filtres = process.argv.slice(2);
const cibles = filtres.length
  ? donnees.categories.filter((c) => filtres.some((f) => c.id.startsWith(f)))
  : donnees.categories;
if (cibles.length === 0) { console.error('aucune cible ne correspond'); process.exit(1); }

const travail = await fs.mkdtemp(path.join(os.tmpdir(), 'maddev-reel-'));
// La bande-son, une fois pour les quatorze : c'est une série.
const son = composeBandeSon({ partition: PARTITIONS.reel });
const fichierSon = path.join(travail, 'bande-son.wav');
await fs.writeFile(fichierSon, wav16(son));
const { s, port } = await serveur();
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/scripts/social/reel.html`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const duree = await page.evaluate(() => window.DUREE);
const total = Math.round(duree * IPS);
if (Math.abs(duree - son.duree) > 0.001) {
  console.error(`! le reel dure ${duree}s et la musique ${son.duree}s — accordez `
    + 'window.DUREE de reel.html et PARTITIONS.reel de bande-son.mjs.');
  process.exit(1);
}

for (const cat of cibles) {
  const debut = Date.now();
  await page.evaluate((d) => window.prepare(d), {
    marque: donnees.marque, slide3: donnees.slide3, categorie: cat, qr, logo,
  });
  await page.evaluate(() => document.fonts.ready);

  const dossierImages = path.join(travail, cat.id);
  await fs.mkdir(dossierImages, { recursive: true });

  for (let f = 0; f < total; f += 1) {
    await page.evaluate((t) => window.image(t), f / IPS);
    await page.screenshot({
      path: path.join(dossierImages, `i-${String(f).padStart(4, '0')}.jpg`),
      type: 'jpeg', quality: 92, animations: 'disabled',
    });
  }

  const destination = path.join(SORTIE, cat.id, 'reel.mp4');
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await executer(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-framerate', String(IPS), '-i', path.join(dossierImages, 'i-%04d.jpg'),
    '-i', fichierSon,
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-movflags', '+faststart', destination,
  ]);
  await fs.rm(dossierImages, { recursive: true, force: true });

  const o = (await fs.stat(destination)).size / 1e6;
  console.log(`${cat.id.padEnd(22)} reel.mp4  ${duree}s · ${o.toFixed(1)} Mo `
    + `· ${((Date.now() - debut) / 1000).toFixed(0)}s de rendu`);
}

await navigateur.close();
s.close();
await fs.rm(travail, { recursive: true, force: true });
console.log(`\n${cibles.length} vidéo(s) — 1080 × 1920, ${IPS} i/s, H.264, musique originale.`);
