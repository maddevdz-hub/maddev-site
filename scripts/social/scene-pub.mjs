/**
 * La scène de la publicité, montée une seule fois pour les deux outils qui
 * s'en servent : genere-pub.mjs qui la filme, apercu-pub.mjs qui la regarde.
 *
 * Rien ici ne décide de la publicité : tout vient de pub-vendeurs.html et de
 * data/categories.json. Ce fichier ne fait que servir les fichiers en HTTP
 * (Chrome refuse une police chargée depuis file://) et attendre que la page
 * soit vraiment prête — polices chargées, captures décodées — avant la
 * première image.
 */
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

export const VUES = ['catalogue', 'produit', 'commande', 'registre', 'chiffres'];

export const FORMATS = {
  916: { cle: '916', largeur: 1080, hauteur: 1920, dit: 'Reels et Stories' },
  45: { cle: '45', largeur: 1080, hauteur: 1350, dit: 'fil' },
};

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};

/** Serveur statique minimal, limité au dépôt. */
export function serveur(racine) {
  const base = path.resolve(racine);
  return new Promise((resolve) => {
    const s = http.createServer(async (req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
      const abs = path.resolve(base, rel);
      if (!abs.startsWith(base)) { res.writeHead(403).end(); return; }
      try {
        const corps = await fs.readFile(abs);
        res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] ?? 'application/octet-stream' });
        res.end(corps);
      } catch { res.writeHead(404).end(); }
    });
    s.listen(0, '127.0.0.1', () => resolve({ s, port: s.address().port }));
  });
}

/** Vérifie que les captures de la démo sont là avant de perdre du temps. */
export async function exigeCaptures(racine) {
  for (const vue of VUES) {
    const fichier = path.join(racine, 'assets', 'demo', `${vue}.png`);
    try { await fs.access(fichier); } catch {
      console.error(`manque assets/demo/${vue}.png — lancez d'abord « npm run capture:demo »`);
      process.exit(1);
    }
  }
}

/**
 * Ouvre la page de la publicité, au format demandé, prête à être filmée.
 * Rend la page, la liste des plans et la durée, toutes lues dans la page.
 */
export async function prepareScene({ navigateur, port, racine, format }) {
  const f = FORMATS[format];
  if (!f) throw new Error(`format inconnu : ${format}`);

  const donnees = JSON.parse(await fs.readFile(path.join(racine, 'data', 'categories.json'), 'utf8'));
  const logo = `data:image/png;base64,${(await fs.readFile(path.join(racine, 'assets', 'dd-mark.png'))).toString('base64')}`;

  const page = await navigateur.newPage({
    viewport: { width: f.largeur, height: f.hauteur },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${port}/scripts/social/pub-vendeurs.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate((d) => window.prepare(d), {
    format: f.cle,
    marque: donnees.marque,
    logo,
    captures: Object.fromEntries(VUES.map((v) => [v, `/assets/demo/${v}.png`])),
    service: 'متجر إلكتروني',
    ctaSous: 'افتح المتجر التجريبي وجرّب الطلب بنفسك.',
    lien: `${donnees.marque.site}/demo/boutique`,
  });

  // Les captures sont de gros PNG : on attend qu'elles soient toutes
  // décodées, sinon les premières images montrent un écran vide.
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {})));
  });
  await page.evaluate(() => document.fonts.ready);

  const { plans, duree } = await page.evaluate(() => ({
    plans: window.PLANS.map((p) => ({ de: p.de, a: p.a, ecran: p.ecran })),
    duree: window.DUREE,
  }));

  return { page, plans, duree, format: f, donnees };
}
