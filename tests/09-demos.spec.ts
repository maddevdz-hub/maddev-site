/**
 * 9. Démonstrations.
 *
 * - Boutique : le parcours complet existant (scripts/parcours-boutique.mjs),
 *   relancé tel quel contre l'adresse testée.
 * - Menu (Café Zitouna) : ajout d'un plat, récapitulatif « Appeler le
 *   serveur » avec le plat et le total, envoi de l'appel. La démo n'envoie
 *   AUCUN message WhatsApp, par conception (« aucun message n'est
 *   réellement envoyé ») : c'est ce qui est vérifié.
 * - Rendez-vous : réservation complète jusqu'à « Rendez-vous confirmé ».
 */
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';

import { BASE, ouvrir, seulementProjet } from './outils/site';

const executer = promisify(execFile);

test('boutique : parcours d’achat complet (parcours:boutique)', async ({}, testInfo) => {
  seulementProjet(testInfo, 'mobile');
  test.setTimeout(300_000);
  try {
    const { stdout } = await executer(process.execPath, [path.join(__dirname, '..', 'scripts', 'parcours-boutique.mjs')], {
      env: { ...process.env, BASE_URL: BASE },
      timeout: 280_000,
      maxBuffer: 10_000_000,
    });
    expect(stdout).toContain('tout est conforme');
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message: string };
    throw new Error(`parcours:boutique a échoué :\n${(err.stdout ?? '').split('\n').slice(-15).join('\n')}\n${(err.stderr ?? err.message).slice(0, 1200)}`);
  }
});

test('menu : ajout d’un plat, récapitulatif et appel du serveur', async ({ page }, testInfo) => {
  seulementProjet(testInfo, 'mobile', 'ordinateur');
  await ouvrir(page, '/demo/menu', 1200);
  const plat = page.locator('button[aria-haspopup="dialog"]').first();
  const nom = (await plat.locator('span.font-bold').first().innerText()).trim();
  await plat.click();
  const fiche = page.locator('[role="dialog"]').filter({ visible: true }).first();
  await fiche.getByRole('button', { name: 'Ajouter à ma commande' }).click();
  await expect(fiche.getByText('Ajouté')).toBeVisible();
  await fiche.locator('button[aria-label="Fermer"]').first().click();

  await page.getByRole('button', { name: 'Appeler le serveur' }).first().click();
  const appel = page.locator('[role="dialog"]').filter({ visible: true }).first();
  await expect.soft(appel, 'le récapitulatif contient le plat ajouté').toContainText(nom);
  await expect.soft(appel, 'le récapitulatif affiche un total').toContainText('Total');
  await appel.getByRole('button', { name: 'Envoyer l’appel' }).click();
  await expect(page.getByText('C’est noté — un serveur arrive à votre table.')).toBeVisible();
  await expect.soft(page.locator('a[href*="wa.me"]').filter({ visible: true }), 'aucun envoi WhatsApp réel depuis la démo menu').toHaveCount(0);
});

test('rendez-vous : réservation complète', async ({ page }, testInfo) => {
  seulementProjet(testInfo, 'mobile', 'ordinateur');
  await ouvrir(page, '/demo/rendezvous', 1500);
  // Les étapes portent leur id sur l'en-tête ; les choix sont dans des groupes nommés.
  await page.locator('[role="group"][aria-label="Soin"] button').first().click();
  // Choisir un soin sélectionne déjà le premier jour libre : on garde ce jour.
  await expect(page.locator('[role="group"][aria-label="Jour"] button[aria-pressed="true"]'), 'un jour est choisi').toHaveCount(1);
  const creneau = page.locator('button[data-debut]').first();
  await creneau.click();
  const recap = page.locator('#recapitulatif');
  await recap.scrollIntoViewIfNeeded();
  await recap.locator('input[type="tel"], input[placeholder="0555 12 34 56"]').first().fill('0555123456');
  await recap.getByRole('button', { name: 'Confirmer le rendez-vous' }).click();
  await expect(recap.getByText('Rendez-vous confirmé')).toBeVisible({ timeout: 15_000 });
});
