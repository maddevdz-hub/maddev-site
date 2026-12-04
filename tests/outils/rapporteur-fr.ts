/**
 * Rapporteur en français : écrit tests/RAPPORT.md à la fin de chaque passage.
 *
 * - le bilan (passés, échoués, ignorés) ;
 * - chaque échec : fichier, test (page et langue dans le titre), projet
 *   (taille d'écran), message, capture copiée dans tests/rapport/captures ;
 * - les avertissements (poids, images, en-têtes) et les scores Lighthouse,
 *   qui ne font jamais échouer un test.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const ECRANS: Record<string, string> = { mobile: '390 × 844', tablette: '768 × 1024', ordinateur: '1440 × 900' };
const RACINE = path.resolve(__dirname, '..');
const CAPTURES = path.join(RACINE, 'rapport', 'captures');

type Echec = { fichier: string; titre: string; projet: string; message: string; capture?: string };

const nettoyer = (s: string) =>
  s
    .replace(/\u001b\[[0-9;]*m/g, '')
    .split('\n')
    .filter((l) => l.trim() && !/^\s+at /.test(l))
    .slice(0, 14)
    .join('\n');

export default class RapporteurFr implements Reporter {
  private passes = 0;
  private echoues: Echec[] = [];
  private ignores = 0;
  private avertissements: string[] = [];
  private lighthouse: string[] = [];
  private debut = Date.now();

  onBegin() {
    fs.rmSync(path.join(RACINE, 'rapport'), { recursive: true, force: true });
    fs.mkdirSync(CAPTURES, { recursive: true });
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const projet = test.parent.project()?.name ?? '';
    const titre = test.titlePath().slice(3).join(' › ');
    for (const a of test.annotations) {
      if (a.type === 'avertissement') this.avertissements.push(`[${projet}] ${a.description}`);
      if (a.type === 'lighthouse') this.lighthouse.push(a.description ?? '');
    }
    // Les annotations ajoutées pendant le test arrivent aussi par le résultat.
    for (const a of result.annotations ?? []) {
      if (a.type === 'avertissement') this.avertissements.push(`[${projet}] ${a.description}`);
      if (a.type === 'lighthouse') this.lighthouse.push(a.description ?? '');
    }
    if (result.status === 'skipped') return void this.ignores++;
    if (result.status === 'passed') return void this.passes++;
    const capture = result.attachments.find((x) => x.contentType === 'image/png' && x.path);
    let cheminCapture: string | undefined;
    if (capture?.path && fs.existsSync(capture.path)) {
      const nom = `${String(this.echoues.length + 1).padStart(3, '0')}-${projet}.png`;
      fs.copyFileSync(capture.path, path.join(CAPTURES, nom));
      cheminCapture = `rapport/captures/${nom}`;
    }
    const message = nettoyer(result.errors.map((e) => e.message ?? String(e.value ?? '')).join('\n') || result.status);
    this.echoues.push({ fichier: path.basename(test.location.file), titre, projet, message, capture: cheminCapture });
  }

  onEnd(result: FullResult) {
    const duree = Math.round((Date.now() - this.debut) / 1000);
    const base = process.env.BASE_URL ?? 'http://localhost:3000';
    const l: string[] = [];
    l.push('# Rapport de la suite de tests MADDEV', '');
    l.push(`- Adresse testée : ${base}`);
    l.push(`- Date : ${new Date().toLocaleString('fr-FR')}`);
    l.push(`- Durée : ${Math.floor(duree / 60)} min ${duree % 60} s`);
    l.push(`- Résultat : **${this.passes} passés, ${this.echoues.length} échoués, ${this.ignores} ignorés** (${result.status})`, '');
    l.push('Rapport détaillé : `npx playwright show-report tests/rapport-html`.', '');

    l.push('## Échecs', '');
    if (!this.echoues.length) l.push('Aucun.', '');
    const parFichier = new Map<string, Echec[]>();
    for (const e of this.echoues) parFichier.set(e.fichier, [...(parFichier.get(e.fichier) ?? []), e]);
    for (const [fichier, liste] of parFichier) {
      l.push(`### ${fichier} — ${liste.length} échec(s)`, '');
      for (const e of liste) {
        l.push(`#### ${e.titre}`, '');
        l.push(`- Écran : ${e.projet} (${ECRANS[e.projet] ?? '?'})`);
        if (e.capture) l.push(`- Capture : [${e.capture}](${e.capture})`);
        l.push('', '```', e.message, '```', '');
      }
    }

    l.push('## Avertissements (ne font pas échouer)', '');
    const uniques = [...new Set(this.avertissements)];
    if (!uniques.length) l.push('Aucun.', '');
    else l.push(...uniques.map((a) => `- ${a}`), '');

    if (this.lighthouse.length) {
      l.push('## Lighthouse (mobile, production)', '', '| Page | Performance | Accessibilité | Bonnes pratiques | SEO |', '| --- | --- | --- | --- | --- |');
      l.push(...[...new Set(this.lighthouse)], '');
    }

    fs.writeFileSync(path.join(RACINE, 'RAPPORT.md'), l.join('\n'));
    console.log(`\nRapport en français : tests/RAPPORT.md (${this.passes} passés, ${this.echoues.length} échoués, ${this.ignores} ignorés)`);
  }
}
