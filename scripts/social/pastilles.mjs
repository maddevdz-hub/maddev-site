/**
 * Les six pastilles « à la une » d'Instagram et les stories qui les remplissent.
 *
 *   npm run pastilles
 *   npm run pastilles -- 02 05      # seulement ces pastilles (préfixe de l'id)
 *
 * Pourquoi ce script. Une pastille ne se crée pas vide : Instagram exige une
 * story existante, et c'est elle qu'on range dedans. Il faut donc publier les
 * stories d'abord, les ranger ensuite, et téléverser la couverture en dernier.
 * Tout est rendu ici, depuis le même gabarit que les carrousels et les reels :
 * mêmes polices, mêmes six couleurs, mêmes pictogrammes au trait. Aucune image
 * de banque, aucune capture volée.
 *
 * La couverture est recadrée en CERCLE par Instagram, dans le carré central :
 * elle ne porte donc qu'un pictogramme, centré. Un texte à ce diamètre ne se
 * lit pas, et le nom de la pastille s'écrit de toute façon sous le cercle.
 *
 * Le rendu s'arrête si window.mesure() trouve un élément qui déborde ou qui
 * mord les zones mortes de l'interface d'Instagram.
 *
 * Sortie : posts/_stories/<id>/couverture.png
 *          posts/_stories/<id>/01.png, 02.png…
 *          posts/_stories/LISEZ-MOI.md
 */
import { chromium } from '@playwright/test';
import QRCode from 'qrcode';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveur } from './scene-pub.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_stories');

const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
const { pastilles } = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'stories.json'), 'utf8'));
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;
const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
  type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
});

const filtres = process.argv.slice(2);
const cibles = filtres.length
  ? pastilles.filter((p) => filtres.some((f) => p.id.startsWith(f)))
  : pastilles;
if (cibles.length === 0) { console.error('aucune pastille ne correspond'); process.exit(1); }

const { s, port } = await serveur(RACINE);
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage({
  viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1,
});
await page.goto(`http://127.0.0.1:${port}/scripts/social/pastilles.html`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

let total = 0;
let fautes = 0;

for (const pastille of cibles) {
  const dossier = path.join(SORTIE, pastille.id);
  await fs.mkdir(dossier, { recursive: true });

  // La couverture : un pictogramme, centré dans le disque.
  await page.evaluate((d) => window.poser(d), { marque: donnees.marque, pastille, story: null, qr, logo });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(dossier, 'couverture.png'), animations: 'disabled' });
  total += 1;

  // Les stories, dans l'ordre de publication.
  for (const [index, story] of pastille.stories.entries()) {
    await page.evaluate((d) => window.poser(d), {
      marque: donnees.marque, pastille, story, index, qr, logo,
    });
    await page.evaluate(() => document.fonts.ready);

    const mal = await page.evaluate(() => window.mesure());
    if (mal.length) {
      fautes += 1;
      console.error(`! ${pastille.id}/${String(index + 1).padStart(2, '0')} — `
        + mal.map((f) => `«${f.texte}» haut ${f.haut} bas ${f.bas}`).join(' · '));
    }
    await page.screenshot({
      path: path.join(dossier, `${String(index + 1).padStart(2, '0')}.png`),
      animations: 'disabled',
    });
    total += 1;
  }
  console.log(`${pastille.id.padEnd(14)} ${pastille.nom.padEnd(12)} `
    + `couverture + ${pastille.stories.length} stories`);
}

await navigateur.close();
s.close();

if (fautes) {
  console.error(`\n! ${fautes} image(s) mordent les zones mortes d'Instagram. `
    + 'Rien n\'est publiable en l\'état : raccourcissez le texte ou desserrez la mise en page.');
  process.exit(1);
}

// Le mode d'emploi, à côté des images : l'ordre compte, et il n'est pas évident.
const mode = [
  '# Les pastilles à la une — mode d\'emploi',
  '',
  'Les images sont prêtes. L\'ordre ci-dessous n\'est pas un conseil : Instagram',
  'ne permet pas de faire autrement.',
  '',
  '## Pour chaque pastille',
  '',
  '1. Publiez les stories `01.png`, `02.png`… **dans l\'ordre**.',
  '2. Ouvrez votre profil → **Nouveau** (le `+` sous la bio).',
  '3. Choisissez ces stories, **dans le même ordre**, puis **Suivant**.',
  '4. Écrivez le nom exact de la pastille (tableau ci-dessous).',
  '5. **Modifier la couverture → Importer depuis la galerie** → `couverture.png`.',
  '',
  '## L\'ordre des pastilles',
  '',
  'La pastille modifiée en dernier passe en tête. Faites-les donc dans cet',
  'ordre-ci, et **`ابدأ من هنا` en dernier** : c\'est elle qui doit rester la',
  'première que l\'on voit.',
  '',
  '| Ordre de création | Dossier | Nom à écrire | Stories |',
  '|---|---|---|---|',
  ...[...cibles].reverse().map((p, i) =>
    `| ${i + 1} | \`${p.id}\` | ${p.nom} | ${p.stories.length} |`),
  '',
  '## Deux choses à ne pas faire',
  '',
  '- **Ne créez pas une pastille à moins de trois stories** : un cercle presque',
  '  vide se lit comme un compte abandonné.',
  '- **Ne recadrez pas les couvertures.** Le pictogramme est déjà centré sur le',
  '  cercle qu\'Instagram découpe ; tout recadrage le décale.',
  '',
  'Les textes vivent dans `data/stories.json`. Une correction s\'y écrit, puis',
  '`npm run pastilles` refait les images.',
  '',
].join('\r\n');
await fs.writeFile(path.join(SORTIE, 'LISEZ-MOI.md'), mode);

console.log(`\n${total} images — 1080 × 1920. Le mode d'emploi est dans `
  + 'posts/_stories/LISEZ-MOI.md : l\'ordre de création compte.');
