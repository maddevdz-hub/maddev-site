/**
 * Rend la publicité Meta « vendeurs en ligne ».
 *
 *   npm run pub              # les deux formats
 *   npm run pub -- 916       # Reels et Stories seulement
 *   npm run pub -- 45        # fil seulement
 *
 * 30 images par seconde, et non 25 : une publicité se juge sur la fluidité
 * du mouvement, et Meta encode les deux sans broncher.
 *
 * Sortie : posts/_pub/vendeurs-916.mp4 et vendeurs-45.mp4
 */
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpeg from 'ffmpeg-static';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const executer = promisify(execFile);
const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_pub');
const IPS = 30;

const FORMATS = {
  916: { cle: '916', largeur: 1080, hauteur: 1920, dit: 'Reels et Stories' },
  45: { cle: '45', largeur: 1080, hauteur: 1350, dit: 'fil' },
};

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};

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

const vues = ['catalogue', 'produit', 'commande', 'registre', 'chiffres'];
for (const vue of vues) {
  const fichier = path.join(RACINE, 'assets', 'demo', `${vue}.png`);
  try { await fs.access(fichier); } catch {
    console.error(`manque assets/demo/${vue}.png — lancez d'abord « npm run capture:demo »`);
    process.exit(1);
  }
}

const filtres = process.argv.slice(2);
const choisis = Object.values(FORMATS)
  .filter((f) => filtres.length === 0 || filtres.includes(f.cle));
if (choisis.length === 0) { console.error('format inconnu : 916 ou 45'); process.exit(1); }

await fs.mkdir(SORTIE, { recursive: true });
const travail = await fs.mkdtemp(path.join(os.tmpdir(), 'maddev-pub-'));
const { s, port } = await serveur();
const navigateur = await chromium.launch({ channel: 'chrome' });

for (const format of choisis) {
  const debut = Date.now();
  const page = await navigateur.newPage({
    viewport: { width: format.largeur, height: format.hauteur },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${port}/scripts/social/pub-vendeurs.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate((d) => window.prepare(d), {
    format: format.cle,
    marque: donnees.marque,
    logo,
    captures: Object.fromEntries(vues.map((v) => [v, `/assets/demo/${v}.png`])),
    service: 'متجر إلكتروني',
    ctaSous: 'افتح المتجر التجريبي وجرّب الطلب بنفسك.',
    lien: `${donnees.marque.site}/demo/boutique`,
  });
  // Les captures sont de gros PNG : on attend qu'elles soient toutes
  // décodées, sinon les premières images de la vidéo montrent un écran vide.
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {})));
  });
  await page.evaluate(() => document.fonts.ready);

  const duree = await page.evaluate(() => window.DUREE);
  const total = Math.round(duree * IPS);
  const dossierImages = path.join(travail, format.cle);
  await fs.mkdir(dossierImages, { recursive: true });

  for (let f = 0; f < total; f += 1) {
    await page.evaluate((t) => window.image(t), f / IPS);
    await page.screenshot({
      path: path.join(dossierImages, `i-${String(f).padStart(4, '0')}.jpg`),
      type: 'jpeg', quality: 93, animations: 'disabled',
    });
  }
  await page.close();

  const destination = path.join(SORTIE, `vendeurs-${format.cle}.mp4`);
  await executer(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-framerate', String(IPS), '-i', path.join(dossierImages, 'i-%04d.jpg'),
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-shortest',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k',
    '-movflags', '+faststart', destination,
  ]);
  await fs.rm(dossierImages, { recursive: true, force: true });

  const o = (await fs.stat(destination)).size / 1e6;
  console.log(`vendeurs-${format.cle}.mp4  ${format.largeur} × ${format.hauteur} (${format.dit})  `
    + `${duree}s · ${o.toFixed(1)} Mo · ${((Date.now() - debut) / 1000).toFixed(0)}s de rendu`);
}

await navigateur.close();
s.close();
await fs.rm(travail, { recursive: true, force: true });
console.log(`\n${choisis.length} vidéo(s) — ${IPS} i/s, H.264 + piste muette.`);
