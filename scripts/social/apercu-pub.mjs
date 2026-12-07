/**
 * Regarde la publicité image par image, sans la rendre en vidéo.
 *
 *   npm run pub:apercu                     # 916, instants par défaut
 *   npm run pub:apercu -- 45 1.6 7.6       # format puis secondes
 *
 * Deux services : les PNG dans posts/_pub/apercu/, pour juger la
 * typographie de près ; et une mesure de chaque ligne de texte, pour
 * savoir avant tout rendu si une ligne passe à la ligne (son masque la
 * couperait) ou si son encre touche le bord de ce masque.
 */
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareScene, serveur, VUES } from './scene-pub.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_pub', 'apercu');

const args = process.argv.slice(2);
const format = args.find((a) => a === '45' || a === '916') ?? '916';
const demandes = args.filter((a) => a !== format).map(Number).filter((n) => !Number.isNaN(n));

const { s, port } = await serveur(RACINE);
const navigateur = await chromium.launch({ channel: 'chrome' });
const { page, plans, duree } = await prepareScene({ navigateur, port, racine: RACINE, format });

// Par défaut : le milieu de chaque plan, puis l'appel final.
const instants = demandes.length
  ? demandes
  : [...plans.map((p) => +(p.de + (p.a - p.de) / 2).toFixed(2)), +(duree - 0.6).toFixed(2)];

await fs.rm(SORTIE, { recursive: true, force: true });
await fs.mkdir(SORTIE, { recursive: true });
for (const t of instants) {
  await page.evaluate((x) => window.image(x), t);
  await page.screenshot({
    path: path.join(SORTIE, `${format}-t${t.toFixed(2)}.png`),
    animations: 'disabled',
  });
}

const mesures = await page.evaluate(() => window.mesureLignes());
const cadres = await page.evaluate(() => window.mesureCadre());
await navigateur.close();
s.close();

console.log(`${instants.length} images dans posts/_pub/apercu/ (format ${format})\n`);
const fautes = mesures.filter((m) => m.replie || m.rogne || m.colle);
mesures.forEach((m) => {
  const etat = m.replie ? 'REPLIÉE' : m.rogne ? 'ROGNÉE' : m.colle ? 'COLLÉE' : 'ok';
  console.log(`${etat.padEnd(8)} plan ${m.plan} ${m.role.padEnd(6)} `
    + `encre ${String(m.encre).padStart(3)} dans ${m.masque} `
    + `· air ${String(m.airHaut).padStart(3)}/${String(m.airBas).padStart(3)} `
    + `· écart ${m.ecart === null ? '  —' : String(m.ecart).padStart(3)} · ${m.texte}`);
});
console.log(fautes.length
  ? `\n! ${fautes.length} ligne(s) à reprendre.`
  : '\naucune ligne repliée, aucune encre rognée, aucune ligne collée.');

console.log('\nAir entre le bas du texte et le haut du téléphone :');
cadres.forEach((c) => console.log(
  `${c.air < 0 ? 'MORD' : 'ok  '}  plan ${c.plan} · ${String(c.air).padStart(4)} px`));
