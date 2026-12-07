/**
 * Un écrivain de ZIP de cinquante lignes, partagé par archive.mjs et
 * pastilles.mjs.
 *
 * Pourquoi pas Compress-Archive ni une bibliothèque :
 *
 *   — Compress-Archive de Windows écrit les chemins avec des contre-obliques.
 *     Android et macOS ne les lisent pas comme des dossiers : l'archive
 *     s'ouvre à plat, tout en vrac. Ici les chemins portent des obliques,
 *     comme le veut la spécification.
 *   — tout est déjà compressé (PNG, MP4) : on range sans recompresser, c'est
 *     plus rapide et le fichier n'est pas plus gros.
 *   — aucune dépendance de plus à installer et à tenir à jour.
 *
 * zlib.crc32 demande Node 20.12 ou au-delà.
 */
import fs from 'node:fs/promises';
import zlib from 'node:zlib';

/** La date d'un fichier au format MS-DOS, que le ZIP exige. */
function horodatage(date) {
  const heure = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff;
  const jour = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
  return { heure, jour };
}

/**
 * Range des entrées dans un ZIP, sans compression.
 * @param {string} destination chemin du .zip à écrire
 * @param {{nom: string, corps: Buffer, date?: Date}[]} entrees
 *        `nom` est le chemin DANS l'archive, toujours avec des obliques.
 * @returns {Promise<number>} la taille du fichier écrit, en octets
 */
export async function ecrisZip(destination, entrees) {
  const locaux = [];
  const centraux = [];
  let position = 0;

  for (const { nom, corps, date } of entrees) {
    const { heure, jour } = horodatage(date ?? new Date());
    const octetsNom = Buffer.from(nom, 'utf8');
    const crc = zlib.crc32(corps);

    const entete = Buffer.alloc(30);
    entete.writeUInt32LE(0x04034b50, 0);
    entete.writeUInt16LE(20, 4);                 /* version minimale */
    entete.writeUInt16LE(0x0800, 6);             /* noms en UTF-8 */
    entete.writeUInt16LE(0, 8);                  /* rangé, non compressé */
    entete.writeUInt16LE(heure, 10);
    entete.writeUInt16LE(jour, 12);
    entete.writeUInt32LE(crc, 14);
    entete.writeUInt32LE(corps.length, 18);
    entete.writeUInt32LE(corps.length, 22);
    entete.writeUInt16LE(octetsNom.length, 26);
    locaux.push(entete, octetsNom, corps);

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
    central.writeUInt16LE(octetsNom.length, 28);
    central.writeUInt32LE(position, 42);
    centraux.push(central, octetsNom);

    position += entete.length + octetsNom.length + corps.length;
  }

  const tailleCentral = centraux.reduce((n, b) => n + b.length, 0);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(centraux.length / 2, 8);
  fin.writeUInt16LE(centraux.length / 2, 10);
  fin.writeUInt32LE(tailleCentral, 12);
  fin.writeUInt32LE(position, 16);

  const archive = Buffer.concat([...locaux, ...centraux, fin]);
  await fs.writeFile(destination, archive);
  return archive.length;
}
