/**
 * 13. En-têtes de sécurité — À SIGNALER seulement (avertissement) :
 * X-Content-Type-Options, Referrer-Policy, et une politique de cadres
 * (X-Frame-Options ou Content-Security-Policy frame-ancestors).
 */
import { test } from '@playwright/test';

import { avertir, seulementProjet } from './outils/site';

test('en-têtes de sécurité des pages du site et des démos', async ({ request }, testInfo) => {
  seulementProjet(testInfo, 'ordinateur');
  for (const c of ['/ar', '/fr/services', '/demo/boutique']) {
    const h = (await request.get(c)).headers();
    if (h['x-content-type-options'] !== 'nosniff') avertir(testInfo, `${c} : X-Content-Type-Options absent (« nosniff » attendu)`);
    if (!h['referrer-policy']) avertir(testInfo, `${c} : Referrer-Policy absent`);
    const cadres = h['x-frame-options'] || /frame-ancestors/.test(h['content-security-policy'] ?? '');
    if (!cadres) avertir(testInfo, `${c} : aucune politique de cadres (X-Frame-Options ou CSP frame-ancestors)`);
  }
});
