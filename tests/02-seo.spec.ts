/**
 * 2. SEO : titres et descriptions uniques, canonical, hreflang réciproques,
 * og:image, indexation, démos en noindex hors sitemap, robots.txt, origine.
 * Lu dans le HTML servi : ne tourne que sur le projet « ordinateur ».
 */
import { expect, test, type APIRequestContext } from '@playwright/test';

import { BASE, DEMOS, EST_PROD, LANGUES, ORIGINE, pagesSite, seulementProjet } from './outils/site';

test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'ordinateur'));

type Tete = { titre: string; description: string; canonical: string; hreflang: Record<string, string>; ogImage: string; robots: string; html: string };

const attr = (html: string, re: RegExp) => (html.match(re)?.[1] ?? '').replace(/&amp;/g, '&');

async function lireTete(request: APIRequestContext, chemin: string): Promise<Tete> {
  const html = await (await request.get(chemin)).text();
  const tete = html.split('</head>')[0];
  const hreflang: Record<string, string> = {};
  for (const m of tete.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)) {
    const l = attr(m[0], /hrefLang="([^"]+)"/i) || attr(m[0], /hreflang="([^"]+)"/i);
    const h = attr(m[0], /href="([^"]+)"/);
    if (l) hreflang[l] = h;
  }
  return {
    titre: attr(tete, /<title>([^<]*)<\/title>/),
    description: attr(tete, /<meta name="description" content="([^"]*)"/),
    canonical: attr(tete, /<link rel="canonical" href="([^"]*)"/),
    hreflang,
    ogImage: attr(tete, /<meta property="og:image" content="([^"]*)"/),
    robots: attr(tete, /<meta name="robots" content="([^"]*)"/),
    html,
  };
}

/** Adresse publique → adresse testée (en local, l'origine publique n'existe pas encore). */
const versBase = (u: string) => u.replace(/^https?:\/\/[^/]+/, BASE);

test('titres et descriptions uniques, canonical, hreflang réciproques, og:image', async ({ request }) => {
  const tetes = new Map<string, Tete>();
  for (const loc of LANGUES) for (const c of pagesSite(loc)) tetes.set(c, await lireTete(request, c));

  const titres = new Map<string, string[]>();
  const descriptions = new Map<string, string[]>();
  for (const [c, t] of tetes) {
    expect.soft(t.titre, `${c} : <title>`).not.toBe('');
    expect.soft(t.description.length, `${c} : meta description`).toBeGreaterThan(30);
    titres.set(t.titre, [...(titres.get(t.titre) ?? []), c]);
    descriptions.set(t.description, [...(descriptions.get(t.description) ?? []), c]);

    expect.soft(t.canonical, `${c} : canonical`).toBe(`${ORIGINE}${c}`);
    expect.soft(t.robots.includes('noindex'), `${c} : la page doit être indexable (robots « ${t.robots} »)`).toBe(false);

    const autre = c.startsWith('/ar') ? 'fr' : 'ar';
    const cheminAutre = c.replace(/^\/(ar|fr)/, `/${autre}`);
    expect.soft(t.hreflang.ar, `${c} : hreflang ar`).toBe(`${ORIGINE}${c.replace(/^\/(ar|fr)/, '/ar')}`);
    expect.soft(t.hreflang.fr, `${c} : hreflang fr`).toBe(`${ORIGINE}${c.replace(/^\/(ar|fr)/, '/fr')}`);
    const reciproque = tetes.get(cheminAutre)?.hreflang[c.slice(1, 3)];
    if (tetes.has(cheminAutre)) expect.soft(reciproque, `${cheminAutre} doit renvoyer vers ${c}`).toBe(`${ORIGINE}${c}`);

    expect.soft(t.ogImage, `${c} : og:image`).not.toBe('');
    if (t.ogImage) {
      const img = await request.get(versBase(t.ogImage));
      expect.soft(img.status(), `${c} : og:image ${t.ogImage}`).toBe(200);
    }
    if (EST_PROD) expect.soft(/maddev\.dev(?!\.)/.test(t.html.replace(/maddev\.dz@gmail\.com/g, '')), `${c} : aucune URL en maddev.dev en production`).toBe(false);
  }
  for (const [titre, pages] of titres) expect.soft(pages.length, `titre en double « ${titre} » : ${pages.join(', ')}`).toBe(1);
  for (const [d, pages] of descriptions) expect.soft(pages.length, `description en double « ${d.slice(0, 60)}… » : ${pages.join(', ')}`).toBe(1);
});

test('les démonstrations sont en noindex et absentes du sitemap', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const d of DEMOS) {
    const t = await lireTete(request, d);
    expect.soft(t.robots.includes('noindex'), `${d} : noindex (robots « ${t.robots} »)`).toBe(true);
    expect.soft(sitemap.includes(`${d}<`) || sitemap.includes(`${d}/`), `${d} : absente du sitemap`).toBe(false);
  }
  expect.soft(/\/demo\//.test(sitemap), 'aucune démo dans le sitemap').toBe(false);
});

test('robots.txt pointe vers le bon sitemap', async ({ request }) => {
  const r = await request.get('/robots.txt');
  expect(r.status()).toBe(200);
  const txt = await r.text();
  expect.soft(txt, 'ligne Sitemap').toContain(`Sitemap: ${ORIGINE}/sitemap.xml`);
  expect.soft(/Disallow:\s*\/\s*$/m.test(txt), 'le site entier ne doit pas être interdit').toBe(false);
});

test('origine des URL publiques', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  if (EST_PROD) {
    expect.soft(sitemap.includes('maddev.dev'), 'aucune URL en maddev.dev dans le sitemap de production').toBe(false);
  } else {
    test.info().annotations.push({ type: 'avertissement', description: `Hors production, les URL publiques valent ${ORIGINE} (NEXT_PUBLIC_SITE_URL n’est défini que pour la production).` });
  }
  expect.soft(sitemap.includes(ORIGINE)).toBe(true);
});
