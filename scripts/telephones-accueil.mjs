/**
 * Captures de la section « Pensé d'abord pour le téléphone » de l'accueil.
 *
 *     npm run telephones:accueil
 *
 * Reprend des captures téléphone déjà présentes dans public/services/ et les
 * écrit en WebP, 400 px de large au plus, dans public/accueil/telephones/.
 * Elles sont servies telles quelles (unoptimized) : la section entière doit
 * peser moins de 400 Ko, et le script le vérifie.
 */
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const SOURCE = resolve('public/services');
const SORTIE = resolve('public/accueil/telephones');
const LIMITE = 400 * 1024;

/** Nom publié → capture source (format téléphone). */
const CAPTURES = {
  urbex: 'capture-urbex.webp',
  'nada-accueil': 'capture-nada-accueil.png',
  showroom: 'realisation-showroom-produit.jpg',
  'nada-fiche': 'capture-nada-fiche.png',
  'el-yasmine': 'etape-el-yasmine-1.png',
  menu: 'capture-menu.png',
  'nada-registre': 'capture-nada-registre.png',
  'urbex-whatsapp': 'etape-urbex-3.webp',
};

mkdirSync(SORTIE, { recursive: true });
let total = 0;
for (const [nom, fichier] of Object.entries(CAPTURES)) {
  const source = resolve(SOURCE, fichier);
  if (!existsSync(source)) throw new Error(`Capture introuvable : ${source}`);
  const cible = resolve(SORTIE, `${nom}.webp`);
  const info = await sharp(source).resize({ width: 400, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(cible);
  total += statSync(cible).size;
  console.log(`✓ ${nom}.webp  ${info.width}×${info.height}  ${Math.round(statSync(cible).size / 1024)} Ko`);
}
console.log(`Total : ${Math.round(total / 1024)} Ko`);
if (total > LIMITE) {
  console.error(`✗ Au-delà de ${LIMITE / 1024} Ko : baisser la qualité ou retirer une capture.`);
  process.exit(1);
}
