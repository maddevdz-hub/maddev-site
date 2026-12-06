/**
 * Photographie la démo Nadâ pour la publicité « vendeurs ».
 *
 *   npm run dev          # dans un autre terminal
 *   npm run capture:demo
 *
 * Les captures sont des pages entières (`fullPage`) prises à 390 px de large
 * et trois fois la densité, donc 1170 px : la publicité peut les faire
 * défiler verticalement dans l'écran du téléphone sans qu'elles pixellisent.
 *
 * Tout l'état de la démo (panier, commandes) vit dans le localStorage du
 * navigateur : ce script n'écrit rien sur le disque du projet et ne touche à
 * aucune donnée réelle. Le nom et l'adresse saisis dans le formulaire sont
 * ceux des exemples livrés avec la démo — rien n'est inventé ici.
 *
 * Sortie : assets/demo/*.png
 */
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'assets', 'demo');
const BASE = process.env.BASE ?? 'http://localhost:3000';

await fs.mkdir(SORTIE, { recursive: true });

const navigateur = await chromium.launch({ channel: 'chrome' });
const contexte = await navigateur.newContext({
  // Une fenêtre haute plutôt qu'une capture de page entière : les pages de
  // la démo montent à 4 500 px, et deux images pareilles dans le même
  // navigateur finissent par faire tomber le moteur de rendu. 1 500 px
  // laissent largement de quoi faire défiler l'écran dans la vidéo.
  viewport: { width: 390, height: 1500 },
  deviceScaleFactor: 2,
  locale: 'fr-FR',
});
let page = await contexte.newPage();

/**
 * Attend les polices et les images avant de photographier l'écran.
 *
 * Le temps de pose avant toute évaluation n'est pas décoratif : interroger
 * la fiche produit pendant qu'elle s'hydrate et décode ses trois vues fait
 * tomber le moteur de rendu. On la laisse finir, puis on la touche.
 */
async function prendre(nom) {
  await page.waitForLoadState('load');
  await page.waitForTimeout(1800);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const images = Array.from(document.images).filter((i) => !i.complete);
    await Promise.all(images.map((i) => new Promise((ok) => {
      i.addEventListener('load', ok, { once: true });
      i.addEventListener('error', ok, { once: true });
      setTimeout(ok, 4000);
    })));
  });
  await page.waitForTimeout(350);
  const fichier = path.join(SORTIE, `${nom}.png`);
  await page.screenshot({ path: fichier });
  const { largeur, hauteur } = await page.evaluate(() => ({
    largeur: window.innerWidth, hauteur: window.innerHeight,
  }));
  console.log(`${nom.padEnd(12)} ${largeur} × ${hauteur} css`);
  return { nom, largeur, hauteur };
}

/**
 * Ouvre une page neuve pour chaque écran. Une capture de page entière à
 * cette densité coûte cher en mémoire ; en recyclant l'onglet, le moteur de
 * rendu repart à zéro et ne finit pas par tomber. Le panier survit : il est
 * dans le localStorage du contexte, pas dans l'onglet.
 */
async function aller(chemin) {
  // Fermer avant d'ouvrir : deux pages lourdes vivantes en même temps, juste
  // après une capture de page entière, font tomber le moteur de rendu.
  if (!page.isClosed()) await page.close();
  for (let essai = 1; ; essai += 1) {
    try {
      page = await contexte.newPage();
      await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      return;
    } catch (erreur) {
      if (essai >= 3) throw erreur;
      console.log(`  ${chemin} : ${erreur.message.split('\n')[0]} — nouvel essai`);
      if (!page.isClosed()) await page.close().catch(() => {});
      await new Promise((ok) => { setTimeout(ok, 1500); });
    }
  }
}

const mesures = [];

// 1. Le catalogue : les produits rangés, ce que le vendeur n'a pas aujourd'hui.
await aller('/demo/boutique/parfums');
mesures.push(await prendre('catalogue'));

// 2. La fiche produit : une page par produit, avec son lien à partager.
await aller('/demo/boutique/p/rose-de-blida');
mesures.push(await prendre('produit'));

// 3. Le bon de commande. Il est sur la fiche elle-même : la démo ne met rien
//    entre la cliente et « Commander », pas même un panier. C'est l'argument
//    du vendeur, alors on le montre rempli, comme elle le remplirait.
//    Le nom, le numéro et la commune sont ceux des exemples livrés avec la
//    démo ; rien n'est inventé ici et rien n'est envoyé : tout reste dans le
//    localStorage du navigateur, et on ne valide pas le formulaire.
// Les champs sont visés par le suffixe de leur identifiant : les libellés
// seuls sont ambigus, « wilaya » apparaissant aussi dans le texte des modes
// de livraison. Une erreur ici doit arrêter le script, pas passer inaperçue.
const champ = (suffixe) => page.locator(`[id$="-${suffixe}"]`);
await champ('nom').fill('Meriem Saidi');
await champ('telephone').fill('0555 12 34 56');
// L'option porte « 16 — Alger » : on vise le code, pas le libellé.
await champ('wilaya').selectOption('16');
// Les communes se chargent à la demande, une fois la wilaya choisie.
// « attached » et non « visible » : une option de liste déroulante fermée
// n'est jamais visible, et l'attente par défaut tournerait jusqu'au bout.
await champ('commune').locator('option').nth(1)
  .waitFor({ state: 'attached', timeout: 15000 });
await champ('commune')
  .selectOption({ label: 'Bab Ezzouar' })
  .catch(() => champ('commune').selectOption({ index: 1 }));
await champ('adresse').fill('Cité des Asphodèles, bât. B, près de la pharmacie');
await page.evaluate(() => {
  document.activeElement?.blur();
  document.getElementById('commande')?.scrollIntoView({ block: 'start' });
});
mesures.push(await prendre('commande'));

// 4. Le registre des commandes : ce que le vendeur ouvre le matin.
await aller('/demo/boutique/admin');
mesures.push(await prendre('registre'));

// 5. Les chiffres : ce qui s'est vendu, sans tableur.
await aller('/demo/boutique/admin/chiffres');
mesures.push(await prendre('chiffres'));

await fs.writeFile(
  path.join(SORTIE, 'mesures.json'),
  `${JSON.stringify(mesures, null, 2)}\n`,
  'utf8',
);

await navigateur.close();
console.log(`\n${mesures.length} captures dans assets/demo/`);
