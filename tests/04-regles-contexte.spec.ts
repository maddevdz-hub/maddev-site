/**
 * 4. Règles de CONTEXTE.md, vérifiées sur le texte AFFICHÉ (pas sur le code) :
 * mots interdits, « بموافقة », adresse au pluriel en arabe (كم), aucun prix
 * sur le site, aucun numéro de téléphone dans les démos, bande de
 * démonstration sur chaque démo.
 *
 * Exception unique (CONTEXTE.md, 2 décembre 2026) : « عالمك الرقمي / univers
 * numérique » est permis dans home.hero.titleAccent (la ligne en couleur du
 * titre du hero), et nulle part ailleurs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

import { DEMOS, LANGUES, nomPage, ouvrir, pagesSite, seulementProjet, texteAffiche } from './outils/site';

test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'mobile'));

const messages = (loc: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'messages', `${loc}.json`), 'utf8'));
const EXCEPTION: Record<string, string> = { ar: messages('ar').home.hero.titleAccent, fr: messages('fr').home.hero.titleAccent };

const INTERDITS_FR: RegExp[] = [
  /\blorem\b/i, /\bTODO\b/, /24 500/, /Super Meuble/i, /Rusicade/i, /Next\.js/i,
  /digital/i, /num[ée]rique/i, /\binnovant/i, /sur-mesure/i, /\bpremium\b/i, /\bexcellence\b/i,
  /passionn[ée]/i, /transformer votre business/i, /équipe d[’']experts/i, /clé en main/i, /depuis des années/i,
];
const A = '[\\u0600-\\u06FF]';
const motAr = (m: string) => new RegExp(`(?<!${A})${m}(?!${A})`);
const INTERDITS_AR: RegExp[] = [
  ...['شنو', 'واش', 'علاش', 'كيفاش', 'إمتى', 'شحال', 'كلش', 'راك', 'اللي', 'بزاف', 'دروك', 'بصح'].map(motAr),
  /بموافقة/, /رقمي/, /ديجيتال/,
];
/** Mots qui finissent par « كم » sans être une adresse au pluriel. */
const KM_PERMIS = new Set(['تحكم', 'التحكم', 'يتحكم', 'حكم', 'بحكم', 'الحكم', 'محكم', 'تراكم', 'كم']);
/** Un prix : nombre suivi d'une devise. */
const PRIX = /\d[\d\s.,]*\s?(DA|DZD|دج|د\.ج|دينار)(?![A-Za-z])/;

for (const loc of LANGUES) {
  for (const chemin of pagesSite(loc)) {
    test(`${nomPage(chemin)} — mots interdits, pluriel, prix`, async ({ page }) => {
      await ouvrir(page, chemin);
      let texte = await texteAffiche(page);
      // L'exception ne vaut que pour le titre du hero de l'accueil.
      if (chemin === `/${loc}`) texte = texte.replace(EXCEPTION[loc], '');
      const trouves = [...INTERDITS_FR, ...(loc === 'ar' ? INTERDITS_AR : [])]
        .map((re) => texte.match(re)?.[0])
        .filter(Boolean);
      expect.soft(trouves, 'mots interdits affichés').toEqual([]);
      expect.soft(texte.includes('بموافقة'), '« بموافقة » affiché').toBe(false);
      if (loc === 'ar') {
        const pluriels = (texte.match(new RegExp(`${A}*كم(?!${A})`, 'g')) ?? []).filter((m) => !KM_PERMIS.has(m));
        expect.soft([...new Set(pluriels)], 'adresse au pluriel (كم) : le site tutoie au singulier (ك)').toEqual([]);
      }
      expect.soft(texte.match(PRIX)?.[0] ?? null, 'aucun prix sur le site (CONTEXTE §2)').toBeNull();
    });
  }
}

for (const demo of DEMOS) {
  test(`démo ${demo} — bande de démonstration, aucun numéro de téléphone`, async ({ page }) => {
    await ouvrir(page, demo);
    const texte = await texteAffiche(page);
    expect.soft(/démonstration|projet fictif/i.test(texte), 'bande « démonstration — projet fictif » visible').toBe(true);
    // Un vrai numéro algérien ; les numéros masqués (05 •• •• •• 12) et les
    // exemples de format des champs (placeholder, non affichés) ne comptent pas.
    const numero = texte.match(/(?:\+?213|\b0)[\s.-]?[567](?:[\s.-]?\d){8}\b/);
    expect.soft(numero?.[0] ?? null, 'numéro de téléphone affiché dans une démo').toBeNull();
    const liensTel = await page.locator('a[href^="tel:"]').count();
    expect.soft(liensTel, 'lien tel: dans une démo').toBe(0);
    for (const re of [/\blorem\b/i, /\bTODO\b/, /Next\.js/i]) expect.soft(texte.match(re)?.[0] ?? null, `« ${re} » dans une démo`).toBeNull();
  });
}
