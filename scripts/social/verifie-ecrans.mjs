/**
 * Vérifie les treize écrans d'interface : rien ne doit déborder.
 *
 *   npm run verifie:ecrans
 *
 * Pourquoi. Chaque écran est écrit à la taille canonique 364 × 620 puis mis
 * à l'échelle. Si son contenu dépasse cette hauteur, .ui-corps n'ayant pas
 * de débordement caché, le bouton du bas passe PAR-DESSUS la barre de pied :
 * « أكّد الطلب » recouvrait « السلّة » et « التوصيل إلى كل الولايات » dans
 * l'écran boutique, et la faute est partie en image jusque dans les posts.
 *
 * Playwright mesure ici scrollHeight contre clientHeight pour chaque écran,
 * et le script sort en erreur au moindre dépassement. Une faute de mise en
 * page ne doit pas se découvrir à l'œil sur une image déjà publiée.
 */
import { chromium } from '@playwright/test';
import QRCode from 'qrcode';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveur } from './scene-pub.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');

const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
const logo = `data:image/png;base64,${(await fs.readFile(path.join(RACINE, 'assets', 'dd-mark.png'))).toString('base64')}`;
const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
  type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
});

const { s, port } = await serveur(RACINE);
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://127.0.0.1:${port}/scripts/social/pastilles.html`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

const mesures = await page.evaluate(({ marque, logo, qr }) => {
  const sortie = [];
  const hote = document.createElement('div');
  /* Taille canonique exacte, hors écran : c'est elle que le zoom met à
     l'échelle, donc c'est elle qu'il faut mesurer. */
  hote.style.cssText = 'position:fixed;left:-9999px;top:0;width:364px;height:620px;'
    + 'border-radius:46px;overflow:hidden;';
  document.body.appendChild(hote);

  for (const nom of Object.keys(ECRANS)) {
    hote.innerHTML = ECRANS[nom]({ marque, logo, qr });
    const ui = hote.firstElementChild;
    const corps = ui.querySelector('.ui-corps');
    const dedans = [...ui.children].reduce((h, el) => h + el.getBoundingClientRect().height, 0);
    sortie.push({
      nom,
      debordeCadre: Math.max(0, Math.round(dedans - 620)),
      debordeCorps: corps ? Math.max(0, corps.scrollHeight - corps.clientHeight) : 0,
    });
  }
  hote.remove();
  return sortie;
}, { marque: donnees.marque, logo, qr });

await navigateur.close();
s.close();

let fautes = 0;
for (const m of mesures) {
  const mal = m.debordeCadre || m.debordeCorps;
  if (mal) fautes += 1;
  console.log(`${mal ? '!' : ' '} ${m.nom.padEnd(16)}`
    + `cadre ${String(m.debordeCadre).padStart(3)} px · corps ${String(m.debordeCorps).padStart(3)} px`);
}

if (fautes) {
  console.error(`\n! ${fautes} écran(s) débordent les 620 px canoniques : leur bas se superpose.`);
  process.exit(1);
}
console.log(`\n${mesures.length} écrans, aucun débordement.`);
