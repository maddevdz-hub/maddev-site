/**
 * Images de l'exemple URBEX, dans le bloc du service « Menu QR » (/services).
 *
 *     npm run exemple:urbex
 *
 * URBEX Food & Snacks (Bordj Bou Arréridj) : proposition publiée avec l'accord
 * du gérant — un exemple réel, pas un client (CONTEXTE.md §5).
 *
 * Produit dans public/services/, en WebP :
 *   capture-urbex.webp   l'accueil de la démo (visuel principal du bloc)
 *   etape-urbex-1.webp   l'autocollant QR de la table 1, aux couleurs d'URBEX
 *   etape-urbex-2.webp   le menu, prix sauce rouge / sauce blanche
 *   etape-urbex-3.webp   le message WhatsApp prêt à partir, sur le reçu
 *
 * Les écrans 2 et 3 et l'accueil sont les captures 390 px du dossier de la
 * proposition (../urbex-proposition/design/captures/en-ligne), recadrées au
 * format des étapes (780 × 1520). L'autocollant est composé dans la page de
 * la démo elle-même, pour en reprendre les polices (Cairo, Barlow Condensed)
 * et le logo ; son QR mène à la démo ?table=1. Le script s'arrête si une
 * source manque.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import puppeteer from 'puppeteer-core';
import QRCode from 'qrcode';
import sharp from 'sharp';

const DEMO = 'https://carte-bba-p7.vercel.app';
const TABLE = `${DEMO}/?table=1`;
const SOURCES = resolve(process.env.URBEX_DIR ?? '../urbex-proposition', 'design/captures/en-ligne');
const SORTIE = resolve('public/services');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function source(nom) {
  const chemin = resolve(SOURCES, nom);
  if (!existsSync(chemin)) throw new Error(`Capture introuvable : ${chemin}`);
  return chemin;
}

async function ecrire(entree, nom) {
  const info = await entree.webp({ quality: 80, effort: 6 }).toFile(resolve(SORTIE, nom));
  console.log(`✓ ${nom}  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} Ko`);
}

// 1. Accueil de la démo : le visuel principal du bloc (cadre téléphone).
await ecrire(sharp(source('1-accueil.png')), 'capture-urbex.webp');

// 2. Le menu : on saute la bande et les onglets pour garder le titre, les
//    sauces et les prix rouge / blanc de la Margherita.
await ecrire(sharp(source('3-pizzas-urbex-filtres.png')).extract({ left: 0, top: 168, width: 780, height: 1520 }), 'etape-urbex-2.webp');

// 3. Le message WhatsApp prêt à partir, posé sur le reçu.
await ecrire(sharp(source('7-envoi-whatsapp.png')).extract({ left: 0, top: 60, width: 780, height: 1520 }), 'etape-urbex-3.webp');

// 4. L'autocollant de la table 1.
const qr = await QRCode.toDataURL(TABLE, {
  errorCorrectionLevel: 'M',
  margin: 1,
  width: 600,
  color: { dark: '#0B0B0B', light: '#FFFFFF' },
});
const navigateur = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
const page = await navigateur.newPage();
await page.setViewport({ width: 390, height: 760, deviceScaleFactor: 2 });
await page.goto(DEMO, { waitUntil: 'networkidle2', timeout: 60000 });
await page.evaluate((qr) => {
  const d = document.createElement('div');
  d.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;' +
    'background:radial-gradient(120% 80% at 50% 30%,#2a1d14 0%,#151413 55%,#0B0B0B 100%)';
  d.innerHTML = `
    <div style="width:300px;border-radius:28px;background:#0B0B0B;border:3px solid #D90012;
                box-shadow:0 0 0 6px rgba(217,0,18,.18),0 30px 60px -20px rgba(0,0,0,.9);
                padding:22px 22px 24px;display:flex;flex-direction:column;align-items:center;gap:12px;
                transform:rotate(-2deg)">
      <img src="/photos/enseigne-neon.webp" alt="" style="width:190px;height:auto;display:block">
      <div style="display:flex;align-items:baseline;gap:10px">
        <span style="font-family:'U Cairo',Cairo,sans-serif;font-weight:800;font-size:30px;color:#F4F1EA;line-height:1">طاولة 1</span>
        <span style="font-family:'U Barlow Condensed','Barlow Condensed',sans-serif;font-style:italic;font-weight:700;font-size:22px;color:#F70213;letter-spacing:.06em">TABLE 1</span>
      </div>
      <div style="background:#fff;border-radius:16px;padding:12px;width:220px">
        <img src="${qr}" alt="" style="width:100%;height:auto;display:block;image-rendering:pixelated">
      </div>
      <div style="font-family:'U Cairo',Cairo,sans-serif;font-weight:700;font-size:21px;color:#F4F1EA;line-height:1.2">امسح الرمز واطلب</div>
      <div style="font-family:'U Barlow Condensed','Barlow Condensed',sans-serif;font-weight:600;font-size:15px;color:#a8a39a;letter-spacing:.12em;text-transform:uppercase;margin-top:-6px">Scannez et commandez</div>
    </div>`;
  d.id = 'autocollant';
  document.body.appendChild(d);
}, qr);
// Seules les deux images de l'autocollant comptent (la page en charge
// d'autres en différé, qui n'arrivent jamais hors écran).
await page.waitForFunction(() => [...document.querySelectorAll('#autocollant img')].every((i) => i.complete && i.naturalWidth > 0), { timeout: 20000 });
await page.evaluateHandle('document.fonts.ready');
await new Promise((r) => setTimeout(r, 500));
const png = await page.screenshot({ type: 'png' });
await navigateur.close();
await ecrire(sharp(png), 'etape-urbex-1.webp');
