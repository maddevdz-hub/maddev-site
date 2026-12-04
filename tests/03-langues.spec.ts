/**
 * 3. Langues : lang et dir, aucune clé brute ni valeur cassée affichée, aucun
 * texte français dans les pages arabes (hors noms propres et marques).
 * Ne dépend pas de la taille d'écran : projet « mobile ».
 */
import { expect, test } from '@playwright/test';

import { LANGUES, nomPage, ouvrir, pagesSite, seulementProjet, texteAffiche } from './outils/site';

test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'mobile'));

/** Mots-outils français : une suite de mots latins qui en contient est une phrase française. */
const MOTS_FR = new Set(['le', 'la', 'les', 'des', 'du', 'de', 'et', 'vous', 'votre', 'vos', 'pour', 'avec', 'sur', 'une', 'un', 'est', 'dans', 'nous', 'notre', 'pas', 'qui', 'que', 'au', 'aux']);

for (const loc of LANGUES) {
  for (const chemin of pagesSite(loc)) {
    test(`${nomPage(chemin)} — langue, direction, textes cassés`, async ({ page }) => {
      await ouvrir(page, chemin);
      const html = page.locator('html');
      await expect.soft(html, 'attribut lang').toHaveAttribute('lang', loc);
      await expect.soft(html, 'attribut dir').toHaveAttribute('dir', loc === 'ar' ? 'rtl' : 'ltr');

      const texte = await texteAffiche(page);
      for (const casse of ['[object Object]', 'MISSING_MESSAGE']) expect.soft(texte.includes(casse), `« ${casse} » affiché`).toBe(false);
      for (const mot of ['undefined', 'NaN', 'null']) expect.soft(new RegExp(`(^|[\\s>(«])${mot}([\\s<).,»]|$)`).test(texte), `« ${mot} » affiché`).toBe(false);
      const cles = texte.match(/\b(?:home|nav|meta|footer|contact|services|process|about|compare|quiz|faq|common)\.[a-z][A-Za-z]+(?:\.[A-Za-z0-9]+)*\b/g) ?? [];
      expect.soft(cles, 'clés de traduction brutes affichées').toEqual([]);

      if (loc === 'ar') {
        // Suites de mots latins de 3 mots ou plus contenant un mot-outil français.
        const suites = texte.match(/[A-Za-zÀ-ÿ’'][A-Za-zÀ-ÿ’' -]{6,}/g) ?? [];
        const fuites = suites.filter((s) => {
          const mots = s.toLowerCase().split(/[\s’'-]+/).filter(Boolean);
          return mots.length >= 3 && mots.some((m) => MOTS_FR.has(m));
        });
        expect.soft(fuites, 'texte français dans une page arabe').toEqual([]);
      }
    });
  }
}
