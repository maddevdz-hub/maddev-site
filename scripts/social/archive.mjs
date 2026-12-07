/**
 * Fabrique maddev-posts.zip — tout ce qui se publie, dans un seul fichier.
 *
 *   npm run archive
 *
 * L'écrivain de ZIP vit dans zip.mjs, partagé avec pastilles.mjs ; il y est
 * expliqué, et pourquoi il ne s'agit ni de Compress-Archive ni d'une
 * bibliothèque.
 *
 * Le dossier _directions reste dehors : ce sont les essais de maquette, ils
 * ne concernent pas la publication. Les aperçus aussi.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ecrisZip } from './zip.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SOURCE = path.join(RACINE, 'posts');
const DESTINATION = path.join(RACINE, 'maddev-posts.zip');
const DEHORS = ['_directions', 'apercu'];

/** Liste les fichiers à ranger, chemins relatifs à posts/, triés. */
async function fichiers(dossier = SOURCE, prefixe = '') {
  const entrees = await fs.readdir(dossier, { withFileTypes: true });
  const sortie = [];
  for (const e of entrees.sort((a, b) => a.name.localeCompare(b.name, 'fr'))) {
    if (DEHORS.includes(e.name) || e.name.endsWith('.zip')) continue;
    const rel = prefixe ? `${prefixe}/${e.name}` : e.name;
    if (e.isDirectory()) sortie.push(...await fichiers(path.join(dossier, e.name), rel));
    else sortie.push(rel);
  }
  return sortie;
}

const entrees = [];
for (const rel of await fichiers()) {
  const absolu = path.join(SOURCE, rel);
  entrees.push({
    nom: rel,
    corps: await fs.readFile(absolu),
    date: (await fs.stat(absolu)).mtime,
  });
}

const taille = await ecrisZip(DESTINATION, entrees);
console.log(`${path.basename(DESTINATION)}  ${entrees.length} fichiers · `
  + `${(taille / 1e6).toFixed(0)} Mo`);
