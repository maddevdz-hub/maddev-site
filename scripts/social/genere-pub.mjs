/**
 * Rend la publicité Meta « vendeurs en ligne », image et son.
 *
 *   npm run pub              # les deux formats
 *   npm run pub -- 916       # Reels et Stories seulement
 *   npm run pub -- 45        # fil seulement
 *
 * 30 images par seconde, et non 25 : une publicité se juge sur la fluidité
 * du mouvement, et Meta encode les deux sans broncher.
 *
 * Le son vient de scripts/social/bande-son.mjs, calculé ici même : aucune
 * musique empruntée, donc rien à déclarer et rien qui puisse être coupé par
 * Meta. Le niveau final est posé par loudnorm à −16 LUFS, le niveau
 * d'usage sur les réseaux.
 *
 * Avant la première image, mesureLignes() vérifie la typographie arabe —
 * lignes repliées, encre rognée, lignes collées. Au moindre défaut, le
 * rendu s'arrête : mieux vaut pas de vidéo qu'une vidéo aux lettres
 * amputées.
 *
 * Sortie : posts/_pub/vendeurs-916.mp4 et vendeurs-45.mp4
 */
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpeg from 'ffmpeg-static';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUPES, PARTITIONS, composeBandeSon, wav16 } from './bande-son.mjs';
import { exigeCaptures, FORMATS, prepareScene, serveur } from './scene-pub.mjs';

const executer = promisify(execFile);
const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_pub');
const IPS = 30;

await exigeCaptures(RACINE);

const filtres = process.argv.slice(2);
const choisis = Object.values(FORMATS).filter((f) => filtres.length === 0 || filtres.includes(f.cle));
if (choisis.length === 0) { console.error('format inconnu : 916 ou 45'); process.exit(1); }

await fs.mkdir(SORTIE, { recursive: true });
const travail = await fs.mkdtemp(path.join(os.tmpdir(), 'maddev-pub-'));
const { s, port } = await serveur(RACINE);
const navigateur = await chromium.launch({ channel: 'chrome' });

// La bande-son, une fois pour les deux formats.
const son = composeBandeSon({ partition: PARTITIONS.publicite });
const fichierSon = path.join(travail, 'bande-son.wav');
await fs.writeFile(fichierSon, wav16(son));

for (const format of choisis) {
  const debut = Date.now();
  const { page, plans, duree } = await prepareScene({
    navigateur, port, racine: RACINE, format: format.cle,
  });

  // 1. La typographie, avant tout rendu.
  const mesures = await page.evaluate(() => window.mesureLignes());
  const fautes = mesures.filter((m) => m.replie || m.rogne || m.colle);
  if (fautes.length) {
    fautes.forEach((m) => console.error(
      `! ${m.replie ? 'ligne repliée' : m.rogne ? 'encre rognée' : 'lignes collées'}`
      + ` — plan ${m.plan}, ${m.role} : ${m.texte}`));
    console.error('\nrendu interrompu. Voyez « npm run pub:apercu » pour regarder de près.');
    process.exit(1);
  }

  // 2. Les coupes du montage doivent tomber sur celles de la musique.
  const coupes = [...plans.map((p) => p.de), plans[plans.length - 1].a];
  const ecart = coupes.find((c, i) => Math.abs(c - COUPES[i]) > 0.001);
  if (ecart !== undefined || coupes.length !== COUPES.length) {
    console.error(`! le montage (${coupes.join(' · ')}) ne suit plus la musique `
      + `(${COUPES.join(' · ')}) — accordez PLANS et bande-son.mjs.`);
    process.exit(1);
  }
  if (Math.abs(duree - son.duree) > 0.001) {
    console.error(`! la vidéo dure ${duree}s et la musique ${son.duree}s.`);
    process.exit(1);
  }

  // 3. Les images.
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

  // 4. Le montage. loudnorm en une passe : c'est de la musique, régulière,
  //    sans silence à rattraper — la seconde passe n'y changerait rien.
  const destination = path.join(SORTIE, `vendeurs-${format.cle}.mp4`);
  await executer(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-framerate', String(IPS), '-i', path.join(dossierImages, 'i-%04d.jpg'),
    '-i', fichierSon,
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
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
console.log(`\n${choisis.length} vidéo(s) — ${IPS} i/s, H.264, musique originale à ${COUPES.length - 1} coupes.`);
