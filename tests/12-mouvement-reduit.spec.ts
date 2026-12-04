/**
 * 12. Mouvement réduit : aucune animation infinie ne tourne quand le
 * visiteur a demandé moins de mouvement.
 */
import { expect, test } from '@playwright/test';

import { DEMOS, LANGUES, defilerTout, nomPage, ouvrir, pagesSite, seulementProjet } from './outils/site';

for (const chemin of [...LANGUES.flatMap((l) => pagesSite(l)), '/demo/boutique', '/demo/menu', '/demo/rendezvous'].filter((c) => !DEMOS.includes(c) || c.split('/').length <= 3)) {
  test(`${nomPage(chemin)} — aucune animation infinie en mouvement réduit`, async ({ page }, testInfo) => {
    seulementProjet(testInfo, 'mobile', 'ordinateur');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ouvrir(page, chemin);
    await defilerTout(page);
    await page.waitForTimeout(500);
    const infinies = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && Number(a.effect?.getTiming().duration) > 50)
        .map((a) => {
          const cible = (a.effect as KeyframeEffect).target as Element | null;
          return `${(a as CSSAnimation).animationName ?? 'animation'} sur ${cible?.tagName.toLowerCase()}.${String(cible?.className ?? '').split(' ').slice(0, 2).join('.')}`;
        }),
    );
    expect(infinies, 'animations infinies en cours').toEqual([]);
  });
}
