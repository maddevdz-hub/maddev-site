/**
 * 10. Accessibilité.
 *
 * - axe sur chaque page, AR et FR, téléphone et ordinateur : échec sur toute
 *   violation « serious » ou « critical » ;
 * - le lien d'évitement fonctionne et le focus est visible ;
 * - au clavier, la tabulation atteint le bouton principal ;
 * - cibles tactiles d'au moins 44 px sur téléphone ;
 * - le script de contraste existant (scripts/contraste.mjs).
 */
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { BASE, DEMOS, LANGUES, nomPage, ouvrir, pagesSite, seulementProjet } from './outils/site';

const executer = promisify(execFile);
const CHEMINS = [...LANGUES.flatMap((l) => pagesSite(l)), ...DEMOS.filter((d) => !d.includes('/p/') || d.endsWith('rose-de-blida'))];

for (const chemin of CHEMINS) {
  test(`${nomPage(chemin)} — axe (serious, critical)`, async ({ page }, testInfo) => {
    seulementProjet(testInfo, 'mobile', 'ordinateur');
    await ouvrir(page, chemin, 1200);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    const graves = r.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.impact} · ${v.id} · ${v.help} · ${v.nodes.length} élément(s) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(graves, 'violations axe graves').toEqual([]);
    const moindres = r.violations.filter((v) => v.impact === 'moderate' || v.impact === 'minor');
    if (moindres.length) testInfo.annotations.push({ type: 'avertissement', description: `${chemin} : axe, ${moindres.length} règle(s) mineure(s) — ${moindres.map((v) => v.id).join(', ')}` });
  });
}

for (const loc of LANGUES) {
  test(`${loc} — lien d’évitement, focus visible, bouton principal au clavier`, async ({ page }, testInfo) => {
    seulementProjet(testInfo, 'mobile', 'ordinateur');
    await ouvrir(page, `/${loc}`);
    await page.keyboard.press('Tab');
    const evitement = await page.evaluate(() => {
      const a = document.activeElement as HTMLAnchorElement;
      const r = a.getBoundingClientRect();
      const s = getComputedStyle(a);
      return { href: a.getAttribute('href'), visible: r.width > 20 && r.height > 10 && s.clip !== 'rect(0px, 0px, 0px, 0px)' };
    });
    expect.soft(evitement.href, 'la première tabulation atteint le lien d’évitement').toBe('#main');
    expect.soft(evitement.visible, 'le lien d’évitement apparaît au focus').toBe(true);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    const arrivee = await page.evaluate(() => ({ hash: location.hash, haut: document.getElementById('main')!.getBoundingClientRect().top }));
    expect.soft(arrivee.hash, 'Entrée mène au contenu (#main)').toBe('#main');

    // Tabulation jusqu'au bouton principal du hero, avec un focus visible.
    await ouvrir(page, `/${loc}`);
    let atteint = false;
    let focusVisible = false;
    for (let i = 0; i < 40 && !atteint; i++) {
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        const principal = document.querySelector('main section a[class*="bg-brand"]');
        const s = getComputedStyle(a);
        return { estPrincipal: a === principal, visible: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' };
      });
      if (r.estPrincipal) {
        atteint = true;
        focusVisible = r.visible;
      }
    }
    expect.soft(atteint, 'la tabulation atteint le bouton principal du hero').toBe(true);
    expect.soft(focusVisible, 'focus visible sur le bouton principal').toBe(true);
  });
}

for (const chemin of LANGUES.flatMap((l) => pagesSite(l))) {
  test(`${nomPage(chemin)} — cibles tactiles ≥ 44 px`, async ({ page }, testInfo) => {
    seulementProjet(testInfo, 'mobile');
    await ouvrir(page, chemin);
    const petites = await page.evaluate(() => {
      const sortie = new Set<string>();
      for (const e of document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [role="tab"]')) {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        if (r.width === 0 || r.height === 0 || s.visibility === 'hidden' || e.closest('[aria-hidden="true"]') || e.classList.contains('sr-only')) continue;
        // Lien dans une phrase : la règle vise le bloc de texte, pas le mot (WCAG 2.5.8, exception « en ligne »).
        const parent = e.parentElement;
        if (e.tagName === 'A' && parent && /^(P|LI|DD|SPAN|LABEL)$/.test(parent.tagName) && (parent.innerText.trim().length > e.innerText.trim().length + 3)) continue;
        if (r.height < 44 || r.width < 44) sortie.add(`${e.tagName.toLowerCase()} ${Math.round(r.width)}×${Math.round(r.height)} « ${(e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 30)} »`);
      }
      return [...sortie];
    });
    expect(petites, 'cibles tactiles sous 44 px').toEqual([]);
  });
}

test('contraste mesuré de la démo menu (scripts/contraste.mjs)', async ({}, testInfo) => {
  seulementProjet(testInfo, 'ordinateur');
  test.setTimeout(240_000);
  const { stdout } = await executer(process.execPath, [path.join(__dirname, '..', 'scripts', 'contraste.mjs')], {
    env: { ...process.env, BASE_URL: BASE },
    timeout: 230_000,
    maxBuffer: 10_000_000,
  });
  const echecs = stdout.split('\n').filter((l) => /✗ ÉCHEC|INTROUVABLE/.test(l)).map((l) => l.trim());
  expect(echecs, 'contrastes sous le seuil AA').toEqual([]);
});
