/**
 * 7. Interactions : rail « Nos travaux », onglets et accordéons, FAQ,
 * questionnaire complet, bande défilante, « Avis gratuit », boutons
 * WhatsApp, QR des cartes.
 */
import { expect, test, type Page } from '@playwright/test';

import { DEMOS, LANGUES, ouvrir, seulementProjet } from './outils/site';

const WA = { ar: 'راسلنا على واتساب', fr: 'Nous écrire sur WhatsApp' } as const;
const SUIVANT = { ar: 'التالي', fr: 'Suivant' } as const;

/** Le bouton WhatsApp du site (barre du bas ou flottant), s'il est visible. */
const boutonWa = (page: Page, loc: 'ar' | 'fr') => page.locator(`a[aria-label="${WA[loc]}"]`).filter({ visible: true });

for (const loc of LANGUES) {
  test.describe(`${loc}`, () => {
    test('rail « Nos travaux » : flèches, défilement, sens de lecture', async ({ page }, testInfo) => {
      await ouvrir(page, `/${loc}`);
      const piste = page.locator('#nos-travaux ul').first();
      await piste.scrollIntoViewIfNeeded();
      const defilable = await piste.evaluate((el) => el.scrollWidth > el.clientWidth + 10);
      expect(defilable, 'la piste du rail défile').toBe(true);
      if (testInfo.project.name === 'ordinateur') {
        await page.locator(`#nos-travaux button[aria-label="${SUIVANT[loc]}"]`).click();
        await page.waitForTimeout(900);
        const x = await piste.evaluate((el) => el.scrollLeft);
        if (loc === 'fr') expect(x, 'FR : la flèche « suivant » défile vers la droite').toBeGreaterThan(50);
        else expect(x, 'AR : la flèche « التالي » défile vers la gauche (scrollLeft négatif)').toBeLessThan(-50);
      } else {
        await piste.evaluate((el) => el.scrollBy({ left: (document.dir === 'rtl' ? -1 : 1) * 300 }));
        await page.waitForTimeout(600);
        const x = await piste.evaluate((el) => el.scrollLeft);
        expect(Math.abs(x), 'défilement au doigt').toBeGreaterThan(50);
      }
    });

    test('onglets et accordéons', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      let trouves = 0;
      for (const c of ['', '/services']) {
        await ouvrir(page, `/${loc}${c}`);
        for (const liste of await page.locator('main [role="tablist"]').filter({ visible: true }).all()) {
          const onglets = liste.locator('[role="tab"]');
          if ((await onglets.count()) < 2) continue;
          trouves++;
          await onglets.nth(1).click();
          await expect.soft(onglets.nth(1), `/${loc}${c} : onglet 2 sélectionné`).toHaveAttribute('aria-selected', 'true');
        }
        for (const b of await page.locator('main button[aria-expanded][aria-controls]').filter({ visible: true }).all()) {
          trouves++;
          const avant = await b.getAttribute('aria-expanded');
          await b.click();
          await expect.soft(b, `/${loc}${c} : accordéon basculé`).toHaveAttribute('aria-expanded', avant === 'true' ? 'false' : 'true');
          if (avant === 'false') {
            const cible = page.locator(`[id="${(await b.getAttribute('aria-controls'))!.split(' ')[0]}"]`);
            await expect.soft(cible, `/${loc}${c} : contenu de l’accordéon visible`).toBeVisible();
          }
        }
      }
      if (!trouves) testInfo.annotations.push({ type: 'avertissement', description: `${loc} : aucun onglet ni accordéon sur l’accueil et /services à cette taille (normal sur main ; présents sur mobile-pro).` });
    });

    test('FAQ : chaque question s’ouvre', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      for (const c of ['', '/contact']) {
        await ouvrir(page, `/${loc}${c}`);
        // Accordéon (components/faq/FaqAccordion.tsx) : boutons aria-controls="faq-…".
        const questions = page.locator('main button[aria-controls^="faq-"]');
        const n = await questions.count();
        expect.soft(n, `/${loc}${c} : questions de FAQ`).toBeGreaterThan(2);
        for (let i = 0; i < n; i++) {
          const q = questions.nth(i);
          await q.click();
          await expect.soft(q, `/${loc}${c} : question ${i + 1} ouverte`).toHaveAttribute('aria-expanded', 'true');
          await expect.soft(page.locator(`[id="${await q.getAttribute('aria-controls')}"]`), `/${loc}${c} : réponse ${i + 1} visible`).toBeVisible();
        }
      }
    });

    test('questionnaire complet jusqu’au résultat et lien WhatsApp avec la recommandation', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      await ouvrir(page, `/${loc}/quiz`, 1500);
      for (let q = 0; q < 10; q++) {
        const cliquee = await page.evaluate(() => {
          const opts = [...document.querySelectorAll<HTMLButtonElement>('main button')].filter(
            (x) => x.offsetHeight > 40 && !x.disabled && !/précédent|السابق|retour|recommencer|إعادة|رجوع/i.test(x.textContent ?? ''),
          );
          opts[0]?.click();
          return !!opts[0];
        });
        if (!cliquee) break;
        await page.waitForTimeout(700);
        // Fin : le lien WhatsApp du résultat (le pied de page en a un autre, sans recommandation).
        const fini = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('main a[href^="https://wa.me/"]')].some((a) => /recommand|أوصى/.test(decodeURIComponent(a.href))));
        if (fini) break;
      }
      const liens = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]')].map((a) => decodeURIComponent(a.href)));
      const reco = liens.find((h) => /recommand|أوصى/.test(h));
      expect(reco, 'lien WhatsApp du résultat, avec la recommandation').toBeTruthy();
    });

    test('bande défilante : animée, immobile en mouvement réduit', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      await ouvrir(page, `/${loc}`);
      await page.locator('.bande').scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      const anime = await page.evaluate(() => document.querySelector('.bande-piste')!.getAnimations().some((a) => a.playState === 'running'));
      expect.soft(anime, 'la bande défile').toBe(true);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await ouvrir(page, `/${loc}`);
      await page.locator('.bande').scrollIntoViewIfNeeded();
      const etat = await page.evaluate(() => {
        const p = document.querySelector('.bande-piste')!;
        return { animations: p.getAnimations().filter((a) => a.playState === 'running').length, transform: getComputedStyle(p).transform };
      });
      expect.soft(etat.animations, 'mouvement réduit : aucune animation').toBe(0);
      expect.soft(['none', 'matrix(1, 0, 0, 1, 0, 0)'], 'mouvement réduit : bande immobile').toContain(etat.transform);
    });

    test('« Avis gratuit » : erreurs, puis ouverture de wa.me avec le lien', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      await page.addInitScript(() => {
        (window as unknown as { __ouvert: string[] }).__ouvert = [];
        window.open = (u?: string | URL) => {
          (window as unknown as { __ouvert: string[] }).__ouvert.push(String(u));
          return null;
        };
      });
      await ouvrir(page, `/${loc}`);
      const champ = page.locator('input[inputmode="url"]');
      const form = champ.locator('xpath=ancestor::form');
      for (const valeur of ['', 'abc']) {
        await champ.fill(valeur);
        await form.locator('button[type="submit"]').click();
        await expect.soft(form.locator('[role="alert"]'), `« ${valeur} » → message d’erreur`).toBeVisible();
        await expect.soft(champ, `« ${valeur} » → champ marqué`).toHaveAttribute('aria-invalid', 'true');
      }
      await champ.fill('@test');
      await form.locator('button[type="submit"]').click();
      const ouverts = await page.evaluate(() => (window as unknown as { __ouvert: string[] }).__ouvert);
      expect(ouverts.length, 'wa.me ouvert').toBe(1);
      expect(ouverts[0]).toContain('https://wa.me/');
      expect(decodeURIComponent(ouverts[0]), 'le message contient le lien').toContain('@test');
    });

    test('WhatsApp : barre du bas sur téléphone, bouton flottant sur ordinateur, message contextuel, absences', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      const mobile = testInfo.project.name === 'mobile';
      await ouvrir(page, `/${loc}`);
      await page.evaluate(() => window.scrollTo(0, 900));
      await page.waitForTimeout(600);
      await expect.soft(boutonWa(page, loc), 'bouton WhatsApp visible sur l’accueil').toHaveCount(1);
      if (mobile) expect.soft(await boutonWa(page, loc).evaluate((a) => !!a.closest('.fixed.inset-x-0')), 'sur téléphone : dans la barre du bas').toBe(true);

      await ouvrir(page, `/${loc}/services`);
      await page.locator('#menu-qr').scrollIntoViewIfNeeded();
      await page.evaluate(() => document.getElementById('menu-qr')!.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(800);
      const href = decodeURIComponent((await boutonWa(page, loc).first().getAttribute('href')) ?? '');
      expect.soft(href, '/services : le message cite le service lu').toContain(loc === 'ar' ? 'قائمة QR' : 'Menu QR');

      for (const c of ['/contact', '/quiz']) {
        await ouvrir(page, `/${loc}${c}`);
        await page.evaluate(() => window.scrollTo(0, 900));
        await page.waitForTimeout(500);
        await expect.soft(boutonWa(page, loc), `${c} : pas de bouton WhatsApp du site`).toHaveCount(0);
      }
      if (loc === 'fr') {
        for (const d of DEMOS.filter((x) => !x.includes('/p/'))) {
          await ouvrir(page, d, 400);
          await expect.soft(page.locator(`a[aria-label="${WA.fr}"], a[aria-label="${WA.ar}"]`), `${d} : pas de bouton WhatsApp du site`).toHaveCount(0);
        }
      }
    });

    test('QR des cartes du rail : visibles seulement à partir de 1024 px', async ({ page }, testInfo) => {
      await ouvrir(page, `/${loc}`);
      await page.locator('#nos-travaux').scrollIntoViewIfNeeded();
      const visibles = await page.evaluate(() => [...document.querySelectorAll('#nos-travaux li svg')].filter((s) => {
        const r = s.getBoundingClientRect();
        return r.width >= 50 && r.width === r.height && getComputedStyle(s.parentElement!).display !== 'none' && (s.parentElement as HTMLElement).offsetParent !== null;
      }).length);
      if (testInfo.project.name === 'ordinateur') expect(visibles, 'QR visibles sur ordinateur').toBeGreaterThanOrEqual(3);
      else expect(visibles, `QR masqués à ${testInfo.project.name}`).toBe(0);
    });
  });
}
