/**
 * Outils communs de la suite : adresses, pages, langues, aides.
 */
import { test, type Page, type TestInfo } from '@playwright/test';

import { routes } from '../../i18n/config';
import { produits } from '../../content/demos/boutique';

export const BASE = (process.env.BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const URL_PROD = 'https://maddev.dev';
export const EST_LOCAL = /localhost|127\.0\.0\.1/.test(BASE);
export const EST_PROD = BASE === URL_PROD;
/** Un seul vrai envoi, uniquement sur la production et sur demande (--envoi-reel). */
export const ENVOI_REEL = process.env.ENVOI_REEL === '1' && EST_PROD;

/**
 * Origine que doivent porter canonical, hreflang, og:image et sitemap.
 * NEXT_PUBLIC_SITE_URL vaut https://maddev.dev en production Vercel ; en local
 * et sur un aperçu, le code retombe sur la même adresse (content/site.ts).
 */
export const ORIGINE = process.env.ORIGINE_ATTENDUE ?? URL_PROD;

/** Ancienne adresse de production : elle redirige vers URL_PROD et ne doit plus apparaître. */
export const ANCIENNE_URL_PROD = 'maddev-site.vercel.app';

export const LANGUES = ['ar', 'fr'] as const;
export type Langue = (typeof LANGUES)[number];

/** Les pages du site, sans préfixe de langue (i18n/config.ts). */
export const CHEMINS = Object.values(routes);
export const pagesSite = (loc: Langue) => CHEMINS.map((c) => `/${loc}${c}`);
export const nomPage = (chemin: string) => chemin || '/ (accueil)';

/** Les démonstrations et leurs sous-pages (français seul). */
export const DEMOS = [
  '/demo/boutique',
  '/demo/boutique/parfums',
  '/demo/boutique/panier',
  '/demo/boutique/livraison',
  ...produits.map((p) => `/demo/boutique/p/${p.slug}`),
  '/demo/boutique/admin',
  '/demo/boutique/admin/chiffres',
  '/demo/boutique/admin/produits',
  '/demo/boutique/admin/liste-noire',
  '/demo/menu',
  '/demo/menu/affiche',
  '/demo/rendezvous',
];

/** Les tests qui ne dépendent pas de la taille d'écran ne tournent qu'une fois. */
export function seulementProjet(testInfo: TestInfo, ...projets: string[]) {
  test.skip(!projets.includes(testInfo.project.name), `limité à : ${projets.join(', ')}`);
}

/** Avertissement : noté dans le rapport, ne fait jamais échouer le test. */
export function avertir(testInfo: TestInfo, message: string) {
  testInfo.annotations.push({ type: 'avertissement', description: message });
}

/** Erreurs console et erreurs de page, collectées pendant le test. */
export function surveillerErreurs(page: Page) {
  const erreurs: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    // Bruit propre au serveur de développement, sans rapport avec le site publié.
    if (/Download the React DevTools|\[Fast Refresh\]|webpack-hmr|_next\/webpack/.test(t)) return;
    erreurs.push(`console : ${t.slice(0, 300)}`);
  });
  page.on('pageerror', (e) => erreurs.push(`page : ${e.message.slice(0, 300)}`));
  return erreurs;
}

/** Va sur une page et attend qu'elle soit chargée, avec deux reprises (compilation du serveur dev). */
export async function ouvrir(page: Page, chemin: string, attente = 800) {
  let derniere: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await page.goto(chemin, { waitUntil: 'load' });
      await page.waitForTimeout(attente);
      return r;
    } catch (e) {
      derniere = e;
    }
  }
  throw derniere;
}

/** Fait défiler toute la page (déclenche les chargements différés et les apparitions). */
export async function defilerTout(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 70));
    }
    window.scrollTo(0, 0);
  });
}

/** Texte affiché de la page (ce que lit le visiteur, pas le code). */
export const texteAffiche = (page: Page) => page.evaluate(() => document.body.innerText);
