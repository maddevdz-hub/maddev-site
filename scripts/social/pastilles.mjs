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
import { ecrisZip } from './zip.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts', '_stories');

const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
const { pastilles } = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'stories.json'), 'utf8'));
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;
const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
  type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
});
/* La pastille « أمثلة » envoie vers la démo, pas vers la racine : son QR
   doit mener là où le texte dit qu'il mène. */
const LIEN_DEMO = `${donnees.marque.site}/demo/boutique`;
const qrDemo = await QRCode.toString(`https://${LIEN_DEMO}`, {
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
  await page.evaluate((d) => window.poser(d), { marque: donnees.marque, pastille, story: null, qr, qrDemo, logo });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(dossier, 'couverture.png'), animations: 'disabled' });
  total += 1;

  // Les stories, dans l'ordre de publication.
  for (const [index, story] of pastille.stories.entries()) {
    await page.evaluate((d) => window.poser(d), {
      marque: donnees.marque, pastille, story, index, qr, qrDemo, logo,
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

// Le guide, écrit à côté des images. Il sort des mêmes données qu'elles :
// une correction dans data/stories.json se retrouve dans les deux, et le
// texte du guide ne peut pas mentir sur ce que montre l'image.

/** Ce que dit une story, en une ou deux lignes, pour le tableau du guide. */
function resume(s, marque) {
  switch (s.type) {
    case 'titre': return [s.kicker && `*${s.kicker}*`, `**${s.titre}**`, s.sous]
      .filter(Boolean).join(' — ');
    case 'liste': return `**${s.titre}** — ${s.points.join(' · ')}`;
    case 'service': return `**${s.nom}** — ${s.ligne}`;
    case 'capture': return `**${s.nom}** — ${s.ligne} *(capture réelle de `
      + `la démo : ${s.fichier})*`;
    case 'etape': return `**${s.numero}. ${s.titre}** — ${s.ligne}`;
    case 'question': return `**${s.q}** — ${s.r}`;
    case 'comptes': return `**${s.titre}** — ${marque.reseaux.map((r) => r.compte)
      .filter((c, i, t) => t.indexOf(c) === i).join(' · ')}`;
    case 'site': return `**${s.titre}** — ${s.lien || marque.site}, avec son QR`;
    default: return s.type;
  }
}

/* Le guide décrit TOUTES les pastilles, même quand on n'en rend qu'une :
   `npm run pastilles -- 03` ne doit pas laisser derrière lui un guide qui
   n'en connaît plus qu'une seule. Seules les images et les ZIP suivent le
   filtre. */
const ordre = [...pastilles].reverse();
const guide = [
  '# Les pastilles à la une — tout, dans un seul fichier',
  '',
  `${pastilles.length} couvertures et `
  + `${pastilles.reduce((n, p) => n + p.stories.length, 0)} stories dans ce `
  + 'dossier. Elles sortent du même gabarit que les',
  'carrousels et les reels — mêmes polices, mêmes six couleurs, pictogrammes',
  'au trait. Aucune image de banque, aucun prix, aucun avis de client, et tout',
  'exemple visuel porte « مثال توضيحي ».',
  '',
  '---',
  '',
  '## 1. Avant de créer quoi que ce soit',
  '',
  'Deux choses se règlent **d\'abord**, parce qu\'elles touchent tout le profil :',
  '',
  '1. **L\'étiquette « AI-generated profile »** sous votre nom. Elle dit au',
  '   visiteur que le compte n\'est pas celui d\'un vrai studio, et elle voyage',
  '   sur tout ce que le compte publie. Voir `posts/_pub/profil-instagram.md`.',
  '2. **La bio, la catégorie et le lien** — le texte prêt à coller est dans le',
  '   même fichier.',
  '',
  'Une pastille posée sur un profil qui n\'est pas réglé ne sert à rien.',
  '',
  '---',
  '',
  '## 2. L\'ordre de création — il n\'est pas négociable',
  '',
  'Instagram remonte en tête la pastille **modifiée en dernier**. Faites-les',
  `donc dans l'ordre ci-dessous, et **${ordre[ordre.length - 1].nom} en dernier** :`,
  'c\'est elle qui doit rester la première que l\'on voit.',
  '',
  '| Ordre | Dossier | Nom à écrire | Stories |',
  '|---|---|---|---|',
  ...ordre.map((p, i) => `| ${i + 1} | \`${p.id}\` | ${p.nom} | ${p.stories.length} |`),
  '',
  '---',
  '',
  '## 3. La manœuvre, pour chaque pastille',
  '',
  'Une pastille **ne se crée pas vide** : Instagram exige une story qui existe',
  'déjà, et c\'est elle qu\'on range dedans. D\'où cet ordre :',
  '',
  '1. Publiez `01.png`, `02.png`… **dans l\'ordre**, en stories.',
  '2. Profil → **Nouveau** (le `+` sous la bio).',
  '3. Choisissez ces stories, **dans le même ordre**, puis **Suivant**.',
  '4. Écrivez le nom exact de la pastille (tableau ci-dessus).',
  '5. **Modifier la couverture → Importer depuis la galerie** → `couverture.png`.',
  '',
  'Les stories disparaissent du profil après 24 h, mais **restent dans la',
  'pastille**. Vous pouvez donc tout publier le même soir.',
  '',
  '---',
  '',
  '## 4. Ce que chaque image dit',
  '',
  'À relire avant de publier : c\'est le texte exact qui est gravé dans le PNG.',
  '',
  ...pastilles.flatMap((p) => [
    `### ${p.nom} — \`${p.id}\``,
    '',
    `Couverture : \`${p.id}/couverture.png\``,
    '',
    '| Fichier | Ce qu\'elle dit |',
    '|---|---|',
    ...p.stories.map((s, i) =>
      `| \`${String(i + 1).padStart(2, '0')}.png\` | ${resume(s, donnees.marque)} |`),
    '',
  ]),
  '---',
  '',
  '## 5. Trois choses à ne pas faire',
  '',
  '- **Ne créez pas une pastille à moins de trois stories.** Un cercle presque',
  '  vide se lit comme un compte abandonné — pire que pas de cercle du tout.',
  '- **Ne recadrez pas les couvertures.** Instagram découpe un cercle dans le',
  '  carré central ; le pictogramme y est déjà centré, tout recadrage le décale.',
  '- **N\'ajoutez pas de pastille « آراء الزبائن » ni « الأسعار ».** Pas de',
  '  client encore, et inventer un avis est interdit par vos propres règles ;',
  '  les prix ne s\'affichent nulle part, c\'est la décision du départ.',
  '',
  '---',
  '',
  '## 6. Corriger un texte',
  '',
  'Les textes vivent dans `data/stories.json`, et nulle part ailleurs. On y',
  'écrit la correction, puis :',
  '',
  '```',
  'npm run pastilles',
  '```',
  '',
  'Les images **et ce guide** sont refaits ensemble : ils ne peuvent pas',
  'diverger. Pour une seule pastille : `npm run pastilles -- 02`.',
  '',
  'Le rendu s\'arrête de lui-même si un texte mord les zones mortes d\'Instagram',
  '— la barre de progression en haut, « répondre » en bas.',
  '',
].join('\r\n');

await fs.writeFile(path.join(SORTIE, 'LISEZ-MOI.md'), guide);

/* Un ZIP par pastille. On en fait une à la fois, un soir, depuis le
   téléphone : envoyer les trente-six images en bloc oblige à les retrouver
   au moment de publier, et c'est là qu'on se trompe d'ordre. Chaque archive
   porte sa couverture, ses stories numérotées et son propre mode d'emploi.
   Les noms dans l'archive restent latins — un nom arabe de fichier survit
   mal au passage d'un téléphone à l'autre. */
for (const [rang, p] of ordre.entries()) {
  if (!cibles.includes(p)) continue;
  const dossier = path.join(SORTIE, p.id);
  const numero = (i) => String(i + 1).padStart(2, '0');
  const fiche = [
    `# ${p.nom}`,
    '',
    `Pastille **${rang + 1} sur ${ordre.length}** à créer. Les autres, et pourquoi`,
    'cet ordre, sont dans le `LISEZ-MOI.md` du dossier `_stories`.',
    '',
    '## La manœuvre',
    '',
    `1. Publiez en stories, **dans l'ordre** : `
      + `${p.stories.map((_, i) => '`' + numero(i) + '.png`').join(', ')}.`,
    '2. Profil → **Nouveau** (le `+` sous la bio).',
    '3. Choisissez-les, **dans le même ordre**, puis **Suivant**.',
    `4. Écrivez le nom exact : **${p.nom}**`,
    '5. **Modifier la couverture → Importer depuis la galerie** → `couverture.png`.',
    '',
    'Les stories quittent le profil après 24 h mais **restent dans la pastille** :',
    'tout peut se publier le même soir.',
    '',
    '## Ce que chaque image dit',
    '',
    '| Fichier | Ce qu\'elle dit |',
    '|---|---|',
    ...p.stories.map((s, i) => `| \`${numero(i)}.png\` | ${resume(s, donnees.marque)} |`),
    '',
    'Pour corriger un texte : `data/stories.json`, puis',
    `\`npm run pastilles -- ${p.id.slice(0, 2)}\`.`,
    '',
  ].join('\r\n');
  await fs.writeFile(path.join(dossier, 'LISEZ-MOI.md'), fiche);

  const noms = ['LISEZ-MOI.md', 'couverture.png',
    ...p.stories.map((_, i) => `${numero(i)}.png`)];
  const entrees = [];
  for (const nom of noms) {
    const absolu = path.join(dossier, nom);
    entrees.push({
      nom: `${p.id}/${nom}`,
      corps: await fs.readFile(absolu),
      date: (await fs.stat(absolu)).mtime,
    });
  }
  const taille = await ecrisZip(path.join(SORTIE, `${p.id}.zip`), entrees);
  console.log(`${`${p.id}.zip`.padEnd(17)} ${rang + 1}e à créer · `
    + `${entrees.length} fichiers · ${(taille / 1e6).toFixed(1)} Mo`);
}

console.log(`\n${total} images — 1080 × 1920. Tout est expliqué dans `
  + 'posts/_stories/LISEZ-MOI.md,\net chaque pastille a son ZIP, prêt à passer '
  + 'au téléphone.');
