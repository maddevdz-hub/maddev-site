/**
 * 1. Pages : sitemap, démos, 404, anciennes routes (301), redirection de la racine.
 * Indépendant de la taille d'écran : ne tourne que sur le projet « ordinateur ».
 */
import { expect, test } from '@playwright/test';

import { DEMOS, ORIGINE, seulementProjet } from './outils/site';

test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'ordinateur'));

test('toutes les URL du sitemap répondent 200', async ({ request }) => {
  const r = await request.get('/sitemap.xml');
  expect(r.status(), 'sitemap.xml').toBe(200);
  const xml = await r.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls.length, 'nombre d’URL dans le sitemap').toBeGreaterThanOrEqual(16);
  for (const u of urls) {
    expect.soft(u.startsWith(ORIGINE), `${u} : origine attendue ${ORIGINE}`).toBe(true);
    const chemin = new URL(u).pathname;
    const res = await request.get(chemin);
    expect.soft(res.status(), `${chemin}`).toBe(200);
  }
});

test('les démonstrations et leurs sous-pages répondent 200', async ({ request }) => {
  for (const d of DEMOS) {
    const res = await request.get(d);
    expect.soft(res.status(), d).toBe(200);
  }
});

test('une page inexistante répond 404', async ({ request }) => {
  for (const c of ['/fr/page-qui-n-existe-pas', '/ar/page-qui-n-existe-pas', '/demo/boutique/page-qui-n-existe-pas', '/demo/boutique/p/produit-inexistant']) {
    const res = await request.get(c);
    expect.soft(res.status(), c).toBe(404);
  }
});

test('les anciennes routes redirigent en 301 vers la bonne cible', async ({ request }) => {
  const cas: [string, string][] = [
    ['/fr/realisations', '/fr/services'],
    ['/ar/realisations', '/ar/services'],
    ['/fr/contact?service=campagne-publicitaire', '/fr/contact?service=page-produit'],
    ['/ar/contact?service=campagne-publicitaire', '/ar/contact?service=page-produit'],
    ['/fr/contact?service=plateforme-sur-mesure', '/fr/contact?service=application'],
    ['/ar/contact?service=plateforme-sur-mesure', '/ar/contact?service=application'],
  ];
  for (const [de, vers] of cas) {
    const res = await request.get(de, { maxRedirects: 0 });
    expect.soft(res.status(), `${de} : code`).toBe(301);
    const loc = res.headers()['location'] ?? '';
    expect.soft(loc.replace(/^https?:\/\/[^/]+/, ''), `${de} : cible`).toBe(vers);
  }
});

test('la racine / redirige selon la langue', async ({ request }) => {
  const cas: { titre: string; headers: Record<string, string>; attendu: string }[] = [
    { titre: 'navigateur en français', headers: { 'accept-language': 'fr-FR,fr;q=0.9' }, attendu: '/fr' },
    { titre: 'navigateur en arabe', headers: { 'accept-language': 'ar-DZ,ar;q=0.9' }, attendu: '/ar' },
    { titre: 'sans langue (défaut : arabe)', headers: { 'accept-language': 'en-US' }, attendu: '/ar' },
    { titre: 'choix mémorisé (cookie fr) prioritaire', headers: { 'accept-language': 'ar', cookie: 'maddev_locale=fr' }, attendu: '/fr' },
  ];
  for (const c of cas) {
    const res = await request.get('/', { maxRedirects: 0, headers: c.headers });
    expect.soft([301, 302, 307, 308], `/ (${c.titre}) : code ${res.status()}`).toContain(res.status());
    const loc = (res.headers()['location'] ?? '').replace(/^https?:\/\/[^/]+/, '');
    expect.soft(loc, `/ (${c.titre}) : cible`).toBe(c.attendu);
  }
});
