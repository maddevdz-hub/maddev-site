/**
 * 5. Mise en page à 360, 390, 768, 1024 et 1440 px : aucun défilement
 * horizontal, aucune image cassée, un alt sur chaque image, aucune erreur
 * console ni de page, et, au fil du défilement, aucun élément fixe ne
 * recouvre un bouton principal (vérifié par elementFromPoint).
 *
 * Les cinq largeurs sont parcourues dans un même test : il ne tourne que
 * sur le projet « ordinateur ».
 */
import { expect, test } from '@playwright/test';

import { DEMOS, LANGUES, defilerTout, nomPage, ouvrir, pagesSite, seulementProjet, surveillerErreurs } from './outils/site';

test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'ordinateur'));

const LARGEURS = [360, 390, 768, 1024, 1440];
const CHEMINS = [...LANGUES.flatMap((l) => pagesSite(l)), ...DEMOS];

for (const chemin of CHEMINS) {
  test(`${nomPage(chemin)} — mise en page à ${LARGEURS.join(', ')} px`, async ({ page }) => {
    const erreurs = surveillerErreurs(page);
    for (const w of LARGEURS) {
      await page.setViewportSize({ width: w, height: w < 640 ? 844 : 900 });
      await ouvrir(page, chemin);
      await defilerTout(page);

      const largeur = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, ecran: window.innerWidth }));
      expect.soft(largeur.page, `${w} px : défilement horizontal (page ${largeur.page} px)`).toBeLessThanOrEqual(largeur.ecran + 1);

      // Images : laisser finir les chargements différés.
      await page.waitForTimeout(500);
      const images = await page.evaluate(() =>
        [...document.images]
          .filter((i) => i.getBoundingClientRect().width > 0 && getComputedStyle(i).visibility !== 'hidden')
          .map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.hasAttribute('alt'), lazy: i.loading === 'lazy' })),
      );
      const cassees = images.filter((i) => !i.ok && !i.lazy).map((i) => i.src.slice(-80));
      expect.soft(cassees, `${w} px : images cassées`).toEqual([]);
      expect.soft(images.filter((i) => !i.alt).map((i) => i.src.slice(-80)), `${w} px : images sans attribut alt`).toEqual([]);

      // Éléments fixes sur les boutons principaux, écran après écran.
      const recouverts = await page.evaluate(async () => {
        const sortie = new Set<string>();
        const fixe = (el: Element | null) => {
          for (let e = el; e && e !== document.body; e = e.parentElement) {
            const p = getComputedStyle(e).position;
            if (p === 'fixed' || p === 'sticky') return e;
          }
          return null;
        };
        const boutons = [...document.querySelectorAll<HTMLElement>('main a[class*="bg-brand"], main button[type="submit"], main a[href*="/contact"][class*="rounded"]')];
        // Zone libre : entre les barres fixes ou collantes PLEINE LARGEUR du haut
        // (en-tête, sous-navigation) et du bas (barre de devis). Un bouton qui
        // passe sous ces barres en défilant est normal ; un élément fixe posé
        // sur un bouton dans la zone libre (bouton flottant…) ne l'est pas.
        const zone = () => {
          let haut = 0;
          let bas = innerHeight;
          for (const e of document.querySelectorAll<HTMLElement>('body *')) {
            const p = getComputedStyle(e).position;
            if (p !== 'fixed' && p !== 'sticky') continue;
            const r = e.getBoundingClientRect();
            if (r.width < innerWidth * 0.9 || r.height === 0 || r.height > innerHeight * 0.5) continue;
            if (r.top <= 1 || (p === 'sticky' && r.top < innerHeight / 2)) haut = Math.max(haut, r.bottom);
            else if (r.bottom >= innerHeight - 1) bas = Math.min(bas, r.top);
          }
          return { haut, bas };
        };
        for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
          const z = zone();
          for (const b of boutons) {
            const r = b.getBoundingClientRect();
            if (r.width === 0 || r.top < z.haut || r.bottom > z.bas || fixe(b)) continue;
            const x = r.left + r.width / 2;
            const yc = r.top + r.height / 2;
            const dessus = document.elementFromPoint(x, yc);
            if (!dessus || b.contains(dessus) || dessus.contains(b)) continue;
            const f = fixe(dessus);
            if (f) sortie.add(`« ${b.innerText.trim().slice(0, 40)} » sous ${f.tagName.toLowerCase()}.${String(f.className).split(' ').slice(0, 3).join('.')}`);
          }
        }
        window.scrollTo(0, 0);
        return [...sortie];
      });
      expect.soft(recouverts, `${w} px : bouton principal recouvert par un élément fixe`).toEqual([]);
    }
    expect.soft([...new Set(erreurs)], 'erreurs console / de page').toEqual([]);
  });
}
