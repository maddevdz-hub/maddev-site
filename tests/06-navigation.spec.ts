/**
 * 6. Navigation : liens de l'en-tête et du pied de page, menu mobile
 * (ouverture, fermeture, Échap, focus piégé), changement de langue qui garde
 * la page, ancres qui amènent leur cible à l'écran.
 */
import { expect, test, type Page } from '@playwright/test';

import { LANGUES, ouvrir, seulementProjet } from './outils/site';

const panneauMenu = async (page: Page) => {
  const ids = ((await page.locator('header button[aria-expanded]').first().getAttribute('aria-controls')) ?? '').split(/\s+/).filter(Boolean);
  for (const id of ids) {
    const p = page.locator(`[id="${id}"]`);
    if (await p.isVisible()) return p;
  }
  return null;
};

for (const loc of LANGUES) {
  test.describe(`${loc}`, () => {
    test('liens de l’en-tête et du pied de page', async ({ page, request }, testInfo) => {
      seulementProjet(testInfo, 'ordinateur');
      await ouvrir(page, `/${loc}`);
      const hrefs = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>('header a[href], footer a[href]')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((h) => h.startsWith('/')),
      );
      expect(hrefs.length, 'liens trouvés').toBeGreaterThan(10);
      for (const h of [...new Set(hrefs)]) {
        const res = await request.get(h.split('#')[0]);
        expect.soft(res.status(), `lien ${h}`).toBe(200);
      }
      // Clic réel sur chaque lien de la navigation principale.
      const nav = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('header nav a[href]')].filter((a) => a.offsetParent).map((a) => a.getAttribute('href')!));
      for (const h of nav) {
        await ouvrir(page, `/${loc}`, 300);
        await page.locator(`header nav a[href="${h}"]`).first().click();
        await page.waitForURL((u) => u.pathname === h.split('#')[0], { timeout: 30_000 }).catch(() => {});
        expect.soft(new URL(page.url()).pathname, `clic sur ${h}`).toBe(h.split('#')[0]);
      }
    });

    test('menu mobile : ouverture, fermeture, Échap, focus piégé', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile');
      await ouvrir(page, `/${loc}`);
      const bouton = page.locator('header button[aria-expanded]').first();
      await bouton.click();
      await expect(bouton, 'aria-expanded après ouverture').toHaveAttribute('aria-expanded', 'true');
      const panneau = await panneauMenu(page);
      expect(panneau, 'panneau du menu visible').not.toBeNull();

      // Focus piégé : 15 tabulations ne doivent jamais sortir du menu.
      const sorties: string[] = [];
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press('Tab');
        const dedans = await page.evaluate((ids) => {
          const a = document.activeElement;
          return ids.some((id) => document.getElementById(id)?.contains(a)) ? null : (a?.textContent ?? a?.tagName ?? '').trim().slice(0, 30);
        }, ((await bouton.getAttribute('aria-controls')) ?? '').split(/\s+/));
        if (dedans) sorties.push(dedans);
      }
      expect.soft(sorties, 'le focus sort du menu ouvert').toEqual([]);

      // Échap ferme et rend le focus au bouton « Menu ».
      await page.keyboard.press('Escape');
      await expect.soft(bouton, 'Échap ferme le menu').toHaveAttribute('aria-expanded', 'false');
      expect.soft(await panneauMenu(page), 'panneau masqué après Échap').toBeNull();
      expect.soft(await bouton.evaluate((b) => b === document.activeElement), 'le focus revient au bouton « Menu »').toBe(true);

      // Fermeture par le bouton.
      await bouton.click();
      const fermer = page.locator('[role="dialog"] button[aria-label]').first();
      if (await fermer.isVisible().catch(() => false)) await fermer.click();
      else await bouton.click();
      await expect.soft(bouton, 'fermeture par le bouton').toHaveAttribute('aria-expanded', 'false');
    });

    test('le changement de langue garde la page en cours', async ({ page }, testInfo) => {
      seulementProjet(testInfo, 'mobile', 'ordinateur');
      const autre = loc === 'ar' ? 'fr' : 'ar';
      for (const c of ['/services', '/contact']) {
        await ouvrir(page, `/${loc}${c}`);
        let bascule = page.locator('[role="group"] button[aria-pressed="false"]').filter({ visible: true }).first();
        if (!(await bascule.isVisible().catch(() => false))) {
          await page.locator('header button[aria-expanded]').first().click();
          bascule = page.locator('[role="group"] button[aria-pressed="false"]').filter({ visible: true }).first();
        }
        await bascule.click();
        await page.waitForURL((u) => u.pathname === `/${autre}${c}`, { timeout: 30_000 }).catch(() => {});
        expect.soft(new URL(page.url()).pathname, `bascule depuis /${loc}${c}`).toBe(`/${autre}${c}`);
      }
    });

    test('les ancres amènent leur cible à l’écran, sous l’en-tête', async ({ page }) => {
      for (const [c, id] of [['', 'nos-travaux'], ['/services', 'menu-qr'], ['/services', 'boutique-en-ligne'], ['/services', 'invitation-mariage']]) {
        await ouvrir(page, `/${loc}${c}#${id}`, 1500);
        const pos = await page.evaluate((i) => {
          const el = document.getElementById(i);
          const h = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
          return el ? { haut: el.getBoundingClientRect().top, entete: h, ecran: innerHeight } : null;
        }, id);
        expect.soft(pos, `#${id} existe`).not.toBeNull();
        if (!pos) continue;
        expect.soft(pos.haut, `/${loc}${c}#${id} : la cible doit être à l’écran (haut à ${Math.round(pos.haut)} px)`).toBeLessThan(pos.ecran * 0.6);
        expect.soft(pos.haut, `/${loc}${c}#${id} : la cible ne doit pas passer sous l’en-tête (${Math.round(pos.entete)} px)`).toBeGreaterThanOrEqual(pos.entete - 4);
      }
    });
  });
}
