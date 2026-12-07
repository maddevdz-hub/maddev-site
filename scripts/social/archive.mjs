/**
 * Fabrique maddev-posts.zip — tout ce qui se publie, dans un seul fichier.
 *
 *   npm run archive
 *
 * Pourquoi un écrivain de ZIP de cinquante lignes plutôt qu'une
 * bibliothèque ou Compress-Archive :
 *
 *   — Compress-Archive de Windows écrit les chemins avec des
 *     contre-obliques. Android et macOS ne les lisent pas comme des
 *     dossiers : l'archive s'ouvre à plat, soixante-dix fichiers en vrac.
 *     Ici les chemins sont écrits avec des obliques, comme le veut la
 *     spécification.
 *   — tout est déjà compressé (PNG, MP4) : on range sans recompresser,
 *     c'est plus rapide et le fichier n'est pas plus gros.
 *   — aucune dépendance de plus à installer et à tenir à jour.
 *
 * Le dossier _directions reste dehors : ce sont les essais de maquette,
 * ils ne concernent pas la publication.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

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
    if (DEHORS.includes(e.name)) continue;
    const rel = prefixe ? `${prefixe}/${e.name}` : e.name;
    if (e.isDirectory()) sortie.push(...await fichiers(path.join(dossier, e.name), rel));
    else sortie.push(rel);
  }
  return sortie;
}

/** La date d'un fichier au format MS-DOS, que le ZIP exige. */
function horodatage(date) {
  const heure = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff;
  const jour = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
  return { heure, jour };
}

const locaux = [];
const centraux = [];
let position = 0;

for (const rel of await fichiers()) {
  const absolu = path.join(SOURCE, rel);
  const corps = await fs.readFile(absolu);
  const { mtime } = await fs.stat(absolu);
  const { heure, jour } = horodatage(mtime);
  const nom = Buffer.from(rel, 'utf8');          /* toujours des obliques */
  const crc = zlib.crc32(corps);                 /* Node 20.12 et au-delà */

  const entete = Buffer.alloc(30);
  entete.writeUInt32LE(0x04034b50, 0);
  entete.writeUInt16LE(20, 4);                   /* version minimale */
  entete.writeUInt16LE(0x0800, 6);               /* noms en UTF-8 */
  entete.writeUInt16LE(0, 8);                    /* rangé, non compressé */
  entete.writeUInt16LE(heure, 10);
  entete.writeUInt16LE(jour, 12);
  entete.writeUInt32LE(crc, 14);
  entete.writeUInt32LE(corps.length, 18);
  entete.writeUInt32LE(corps.length, 22);
  entete.writeUInt16LE(nom.length, 26);
  locaux.push(entete, nom, corps);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(0, 10);
  central.writeUInt16LE(heure, 12);
  central.writeUInt16LE(jour, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(corps.length, 20);
  central.writeUInt32LE(corps.length, 24);
  central.writeUInt16LE(nom.length, 28);
  central.writeUInt32LE(position, 42);
  centraux.push(central, nom);

  position += entete.length + nom.length + corps.length;
}

const debutCentral = position;
const tailleCentral = centraux.reduce((n, b) => n + b.length, 0);
const fin = Buffer.alloc(22);
fin.writeUInt32LE(0x06054b50, 0);
fin.writeUInt16LE(centraux.length / 2, 8);
fin.writeUInt16LE(centraux.length / 2, 10);
fin.writeUInt32LE(tailleCentral, 12);
fin.writeUInt32LE(debutCentral, 16);

const archive = Buffer.concat([...locaux, ...centraux, fin]);
await fs.writeFile(DESTINATION, archive);
console.log(`${path.basename(DESTINATION)}  ${centraux.length / 2} fichiers · `
  + `${(archive.length / 1e6).toFixed(0)} Mo`);
