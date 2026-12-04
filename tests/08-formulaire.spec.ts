/**
 * 8. Formulaire de contact.
 *
 * Interface (AR et FR) : /api/contact est INTERCEPTÉ (route.fulfill), aucun
 * e-mail ne part. Erreurs par champ, numéro en chiffres arabes-indiens
 * accepté (et normalisé en 0-9), état de succès.
 *
 * API directe, en local seulement : JSON invalide, champs invalides, pot de
 * miel, limite de débit (429 au 4e envoi). Chaque passage utilise une
 * adresse IP fictive (x-forwarded-for) : la limite est comptée par IP.
 *
 * Un seul VRAI envoi, uniquement avec --envoi-reel sur la production.
 */
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

import { ENVOI_REEL, EST_LOCAL, LANGUES, ouvrir, seulementProjet } from './outils/site';

const t = (loc: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'messages', `${loc}.json`), 'utf8')).contact.form;

for (const loc of LANGUES) {
  test.describe(`${loc} — interface`, () => {
    test.beforeEach(({}, testInfo) => seulementProjet(testInfo, 'mobile', 'ordinateur'));

    test('erreurs par champ, chiffres arabes-indiens acceptés, succès', async ({ page }) => {
      const envois: Record<string, unknown>[] = [];
      await page.route('**/api/contact', async (route) => {
        envois.push(route.request().postDataJSON());
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, delivered: true }) });
      });
      const textes = t(loc);
      await ouvrir(page, `/${loc}/contact`);
      const envoyer = page.locator('main form button[type="submit"]').first();

      // 1. Tout vide : trois champs signalés, aucun envoi.
      await envoyer.click();
      for (const id of ['name', 'contact', 'message']) {
        await expect.soft(page.locator(`#${id}`), `champ ${id} marqué`).toHaveAttribute('aria-invalid', 'true');
        await expect.soft(page.locator(`#${id}-error`), `message sous ${id}`).toBeVisible();
      }
      await expect.soft(page.locator('#name'), 'focus sur le premier champ fautif').toBeFocused();

      // 2. Contact invalide : message précis, aucun envoi.
      await page.fill('#name', 'Test MADDEV');
      await page.fill('#contact', 'abc');
      await page.fill('#message', 'Test automatisé du formulaire');
      await envoyer.click();
      await expect.soft(page.locator('#contact-error'), 'contact invalide : message précis').toHaveText(textes.contactInvalid);
      expect.soft(envois.length, 'aucun envoi tant qu’un champ est invalide').toBe(0);

      // 3. Numéro en chiffres arabes-indiens : accepté, envoyé en 0-9, succès affiché.
      await page.fill('#contact', '٠٥٥١٥٨٤٥٨١');
      await envoyer.click();
      await expect(page.locator('[role="status"]'), 'état de succès').toBeVisible({ timeout: 15_000 });
      await expect.soft(page.locator('[role="status"] h2')).toHaveText(textes.successTitle);
      expect(envois.length, 'un envoi (intercepté)').toBe(1);
      expect.soft(envois[0].contact, 'numéro normalisé en chiffres latins').toBe('0551584581');
      expect.soft(envois[0].locale).toBe(loc);
    });
  });
}

test.describe.serial('API /api/contact (local)', () => {
  const ip = `10.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}`;
  const entetes = { 'content-type': 'application/json', 'x-forwarded-for': ip };
  const ancien = Date.now() - 60_000;

  test.beforeEach(({}, testInfo) => {
    seulementProjet(testInfo, 'ordinateur');
    test.skip(!EST_LOCAL, 'tests directs de l’API : en local seulement');
  });

  test('1. JSON invalide → 400', async ({ request }) => {
    const r = await request.post('/api/contact', { headers: entetes, data: Buffer.from('{pas du json') });
    expect(r.status()).toBe(400);
    expect((await r.json()).error).toBe('invalid_json');
  });

  test('2. champs invalides → 400 avec la liste des champs', async ({ request }) => {
    const r = await request.post('/api/contact', { headers: entetes, data: { name: 'A', contact: 'abc', message: 'x', locale: 'fr', formLoadedAt: ancien } });
    expect(r.status()).toBe(400);
    const j = await r.json();
    expect(j.error).toBe('invalid_fields');
    expect([...j.fields].sort()).toEqual(['contact', 'message', 'name']);
  });

  test('3. pot de miel rempli → 200 sans envoi', async ({ request }) => {
    const r = await request.post('/api/contact', { headers: entetes, data: { name: 'Robot', contact: 'robot@exemple.com', message: 'Bonjour bonjour', company: 'Spam SARL', locale: 'fr', formLoadedAt: ancien } });
    expect(r.status()).toBe(200);
    expect(await r.json()).toEqual({ ok: true, delivered: false });
  });

  test('4. limite de débit : 429 au 4e envoi', async ({ request }) => {
    const r = await request.post('/api/contact', { headers: entetes, data: { name: 'Robot', contact: 'robot@exemple.com', message: 'Bonjour bonjour', company: 'x', locale: 'fr', formLoadedAt: ancien } });
    expect(r.status(), 'quatrième envoi de la même adresse en 10 minutes').toBe(429);
    expect(r.headers()['retry-after'], 'en-tête Retry-After').toBeTruthy();
  });
});

test('envoi réel unique (--envoi-reel, production)', async ({ request }, testInfo) => {
  seulementProjet(testInfo, 'ordinateur');
  test.skip(!ENVOI_REEL, 'seulement avec npm run test:prod -- --envoi-reel');
  // L'objet est construit par le serveur (« MADDEV — nouvelle demande : <service> ») :
  // « [TEST] » y figure par le service, faute de pouvoir le préfixer sans changer le code.
  const r = await request.post('/api/contact', {
    headers: { 'content-type': 'application/json' },
    data: {
      name: '[TEST] Suite automatisée',
      contact: 'maddev.dz@gmail.com',
      service: '[TEST]',
      message: '[TEST] Envoi unique de la suite de tests (npm run test:prod -- --envoi-reel). Rien à traiter.',
      locale: 'fr',
      formLoadedAt: Date.now() - 60_000,
    },
  });
  expect(r.status()).toBe(200);
  expect(await r.json()).toEqual({ ok: true, delivered: true });
});
