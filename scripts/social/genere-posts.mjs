/**
 * Génère les visuels des publications de lancement — Instagram / Facebook.
 *
 *   npm run posts
 *
 * Pour chaque cible de data/categories.json :
 *   posts/<id>/slide-1.png   la question d'accroche + le pictogramme
 *   posts/<id>/slide-2.png   les 4 points ✓ + la maquette « مثال توضيحي »
 *   posts/<id>/slide-3.png   l'appel : WhatsApp, Instagram, le site
 *   posts/<id>/caption.txt   la légende, la variante en derja, les hashtags
 *
 * Le gabarit scripts/social/gabarit.html est servi en HTTP (et non en
 * file://) : Chrome refuse les polices locales chargées depuis file://.
 * On attend document.fonts.ready avant chaque capture, puis on vérifie
 * trois choses sur la page rendue — aucun texte hors du cadre, aucun
 * chevauchement des blocs de texte, aucune taille de police sous 28 px.
 */
import { chromium } from '@playwright/test';
import QRCode from 'qrcode';
import sharp from 'sharp';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');
const SORTIE = path.join(RACINE, 'posts');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

/** Serveur statique minimal, limité à la racine du dépôt. */
function serveur() {
  return new Promise((resolve) => {
    const s = http.createServer(async (req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
      const abs = path.resolve(RACINE, rel);
      if (!abs.startsWith(RACINE)) { res.writeHead(403).end(); return; }
      try {
        const corps = await fs.readFile(abs);
        res.writeHead(200, { 'content-type': TYPES[path.extname(abs)] ?? 'application/octet-stream' });
        res.end(corps);
      } catch {
        res.writeHead(404).end('introuvable');
      }
    });
    s.listen(0, '127.0.0.1', () => resolve({ s, port: s.address().port }));
  });
}

/** assets/dd-mark.png — le monogramme DD, fond transparent, depuis le SVG de la charte. */
async function marque() {
  const dest = path.join(RACINE, 'assets', 'dd-mark.png');
  const svg = await fs.readFile(path.join(RACINE, 'public', 'logo', 'maddev-mark.svg'));
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await sharp(svg, { density: 600 }).resize({ width: 1024 }).png().toFile(dest);
  const b64 = (await fs.readFile(dest)).toString('base64');
  return { dest, dataUri: `data:image/png;base64,${b64}` };
}

/** Le nom arabe de chaque plateforme, pour la légende. */
const NOM_RESEAU = {
  instagram: 'انستغرام', facebook: 'فيسبوك', tiktok: 'تيك توك',
};

/**
 * « انستغرام وفيسبوك وتيك توك: @maddev.studio » — et une ligne par compte
 * si les plateformes ne portent pas le même nom. Même règle que dans
 * scripts/social/reseaux.js, qui s'en charge pour les visuels.
 */
function comptes(marqueInfos) {
  const groupes = [];
  marqueInfos.reseaux.forEach((r) => {
    const g = groupes.find((x) => x.compte === r.compte);
    if (g) g.plateformes.push(r.plateforme);
    else groupes.push({ compte: r.compte, plateformes: [r.plateforme] });
  });
  return groupes.map((g) => {
    const noms = g.plateformes.map((p) => NOM_RESEAU[p] ?? p);
    const liste = noms.length > 1
      ? `${noms.slice(0, -1).join(' و')} و${noms[noms.length - 1]}`
      : noms[0];
    return `📲 ${liste}: ${g.compte}`;
  });
}

/** La légende, dans l'ordre imposé par la charte éditoriale. */
function legende(cat, marqueInfos) {
  const c = cat.caption;
  return [
    c.question,
    ...c.benefices,
    '',
    ...c.points.map((p) => `✓ ${p}`),
    '',
    '🚀 طوّر حضورك الرقمي مع MADDEV.',
    '📩 راسلنا في الخاص واحصل على عرض يناسب مشروعك.',
    ...comptes(marqueInfos),
    `🌐 ${marqueInfos.site}`,
    '',
    marqueInfos.signature,
    '',
    `— سطر افتتاحي بديل (بالدارجة): ${c.darija}`,
    '',
    c.hashtags.join(' '),
    '',
  ].join('\n');
}

/** posts/index.html — tout le lot sur une page, pour relecture. */
function pageIndex(donnees) {
  const bloc = (c) => `
  <section class="cible" id="${c.id}">
    <header>
      <span class="num">${String(c.numero).padStart(2, '0')}</span>
      <h2>${c.nom}</h2>
      <span class="service">${c.service}</span>
    </header>
    <div class="lot">
      <div class="vignettes">
        ${[1, 2, 3].map((i) => `<figure><img src="${c.id}/slide-${i}.png" alt="${c.nom} — ${i}">
          <figcaption>slide-${i}.png</figcaption></figure>`).join('')}
      </div>
      <div class="texte">
        <div class="barre"><b>caption.txt</b>
          <button type="button" data-cible="${c.id}">نسخ</button></div>
        <pre id="t-${c.id}">${legende(c, donnees.marque).replace(/[&<>]/g, (m) =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))}</pre>
      </div>
    </div>
  </section>`;

  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>MADDEV — منشورات الإطلاق</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#14161c;color:#f7f6f4;font-family:'Segoe UI',system-ui,sans-serif;padding:48px 36px 80px}
h1{font-size:34px;margin-bottom:6px}
.chapeau{color:#c9cad1;font-size:17px;line-height:1.7;max-width:900px;margin-bottom:14px}
.sommaire{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 40px}
.sommaire a{padding:8px 16px;border:1px solid #2a2e39;border-radius:999px;color:#c9cad1;
  text-decoration:none;font-size:15px}
.sommaire a:hover{border-color:#ff8a5f;color:#f7f6f4}
.cible{border-top:1px solid #2a2e39;padding:34px 0}
.cible header{display:flex;align-items:center;gap:16px;margin-bottom:20px;flex-wrap:wrap}
.num{font-size:15px;font-weight:700;color:#14161c;background:linear-gradient(135deg,#ff5a5f,#ff8a5f);
  padding:5px 12px;border-radius:999px}
.cible h2{font-size:25px}
.service{color:#c9cad1;font-size:16px}
.lot{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);gap:28px;align-items:start}
.vignettes{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
figure img{width:100%;display:block;border-radius:14px;border:1px solid #2a2e39}
figcaption{color:#c9cad1;font-size:13px;margin-top:7px;text-align:center}
.texte{border:1px solid #2a2e39;border-radius:16px;overflow:hidden}
.barre{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;
  background:rgba(42,46,57,.5);border-bottom:1px solid #2a2e39;font-size:14px}
.barre button{background:linear-gradient(135deg,#ff5a5f,#ff8a5f);color:#14161c;border:0;
  padding:7px 16px;border-radius:999px;font-weight:700;cursor:pointer;font-size:14px}
pre{padding:16px;white-space:pre-wrap;font-family:inherit;font-size:15px;line-height:1.75;color:#f7f6f4}
@media (max-width:1100px){.lot{grid-template-columns:1fr}}
</style></head><body>
<h1>منشورات الإطلاق — MADDEV</h1>
<p class="chapeau">أربع عشرة فئة، لكل واحدة كاروسيل من ثلاث شرائح (1080 × 1350)، ونصّ المنشور،
وريل عمودي (1080 × 1920، 11 ثانية) بموسيقى أصلية داخل الملف.
كل واجهة في الصور مكتوب عليها «مثال توضيحي». لا أسعار ولا أرقام ولا أسماء زبائن، ولا رقم هاتف:
الدعوة إلى الحسابات وإلى <b>maddev.dev</b>.
ترتيب النشر المقترح في <b>calendar.md</b>.</p>
<nav class="sommaire">
  ${donnees.categories.map((c) => `<a href="#${c.id}">${String(c.numero).padStart(2, '0')} · ${c.nom}</a>`).join('')}
</nav>
${donnees.categories.map(bloc).join('')}
<script>
document.querySelectorAll('.barre button').forEach((b) => {
  b.addEventListener('click', async () => {
    await navigator.clipboard.writeText(document.getElementById('t-' + b.dataset.cible).textContent);
    const t = b.textContent; b.textContent = 'نُسخ ✓';
    setTimeout(() => { b.textContent = t; }, 1400);
  });
});
</script>
</body></html>`;
}

/** posts/calendar.md — l'ordre de publication proposé. */
function calendrier(donnees) {
  // On commence par les deux cibles qui décident vite et qui sont nombreuses :
  // les vendeurs en ligne, puis la restauration.
  const ordre = ['02-vente-en-ligne', '04-restaurants', '03-mode-beaute', '05-cliniques',
    '09-immobilier', '06-salons', '01-meubles', '13-startups', '11-artisans',
    '07-ecoles', '14-salles-fetes', '10-automobile', '08-salles-sport', '12-nouveaux-projets'];
  const mois = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان',
    'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const jours = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const depart = new Date(2026, 11, 8); // mardi 8 décembre 2026

  const lignes = ordre.map((id, i) => {
    const c = donnees.categories.find((x) => x.id === id);
    const d = new Date(depart); d.setDate(depart.getDate() + i * 2);
    return `| ${i + 1} | ${jours[d.getDay()]} ${d.getDate()} ${mois[d.getMonth()]} ${d.getFullYear()} `
      + `| ${c.nom} | \`posts/${c.id}/\` | ${c.service} |`;
  });

  return `# ترتيب النشر المقترح — منشورات الإطلاق

منشور كل يومين، بدءًا من الثلاثاء 8 ديسمبر 2026. البداية بالبائعين على
انستغرام وتيك توك ثم المطاعم: هما الفئتان الأكثر عددًا والأسرع في القرار.

**التوقيت:** بين 19:00 و21:30 بتوقيت الجزائر — الوقت الذي يفتح فيه أصحاب
المحلات هواتفهم بعد غلق المحل.

**لكل منشور:** الشرائح الثلاث من \`slide-1.png\` إلى \`slide-3.png\` بهذا
الترتيب، ونصّ \`caption.txt\` كما هو. السطر البديل بالدارجة موجود في آخر الملف:
استعمله بدل السطر الأول إذا أردت نبرة أقرب، ولا تجمع بينهما.

| # | التاريخ | الفئة | المجلد | الخدمة |
|---|---|---|---|---|
${lignes.join('\n')}

## بعد الدورة الأولى

- أعد نشر الفئات التي جاءت منها رسائل، بصيغة ريلز (\`reel.mp4\` في نفس المجلد).
- الشريحة الأولى هي التي توقف التمرير: إن لم يتفاعل منشور، غيّر سؤالها قبل
  أن تغيّر أي شيء آخر.
- لا تنشر منشورين في اليوم نفسه، ولا تنشر فئتين متقاربتين في يومين متتاليين
  (الترتيب أعلاه يراعي ذلك).
`;
}

/** Contrôles sur la page rendue : débordement, chevauchement, taille de police. */
async function controle(page) {
  return page.evaluate(() => {
    const scene = document.getElementById('scene');
    const cadre = scene.getBoundingClientRect();
    const alertes = [];
    const textes = [];

    const estTexte = (el) => {
      const direct = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 0,
      );
      return direct;
    };

    scene.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const st = getComputedStyle(el);

      // 1. Rien ne sort de la scène. Les halos, le grain et le filigrane
      //    débordent par construction : ce sont des fonds, pas du contenu.
      const decor = el.closest('.halo, .grain, .filigrane');
      if (!decor && (r.left < cadre.left - 1 || r.right > cadre.right + 1
        || r.top < cadre.top - 1 || r.bottom > cadre.bottom + 1)) {
        alertes.push(`hors cadre : ${el.className || el.tagName}`);
      }

      if (!estTexte(el)) return;
      const taille = parseFloat(st.fontSize);
      textes.push({ el, r: { l: r.left, t: r.top, w: r.width, h: r.height }, taille,
        nom: el.className || el.tagName, texte: el.textContent.trim().slice(0, 24),
        interface: Boolean(el.closest('.tel, .flottant')) });

      // 2. Taille minimale, hors interface du téléphone (réduite volontairement).
      if (taille < 28 && !el.closest('.tel, .flottant, .pagination')) {
        alertes.push(`police ${taille}px < 28px : « ${el.textContent.trim().slice(0, 28)} »`);
      }

      // 3. Débordement interne d'un bloc de texte.
      if (el.scrollHeight > el.clientHeight + 2 && st.overflow !== 'visible') {
        alertes.push(`texte tronqué : ${el.className || el.tagName}`);
      }
    });

    // 4. L'interface du téléphone n'est jamais rognée par l'écran.
    scene.querySelectorAll('.ecran').forEach((ecran) => {
      const e = ecran.getBoundingClientRect();
      ecran.querySelectorAll('.ui *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        // Les rues du plan débordent volontairement d'un parent qui les rogne.
        if (el.closest('.ui-plan')) return;
        if (r.bottom > e.bottom + 1 || r.top < e.top - 1
          || r.right > e.right + 1 || r.left < e.left - 1) {
          alertes.push(`écran rogné : ${el.className || el.tagName}`);
        }
      });
    });

    // 5. Chevauchement de deux blocs de texte hors interface du téléphone
    //    (où les cartes se superposent volontairement).
    const grands = textes.filter((t) => t.taille >= 28 && !t.interface);
    for (let i = 0; i < grands.length; i += 1) {
      for (let j = i + 1; j < grands.length; j += 1) {
        const a = grands[i].r; const b = grands[j].r;
        // Un élément qui en contient un autre (le mot en dégradé dans son
        // titre) n'est pas un chevauchement.
        if (grands[i].el.contains(grands[j].el) || grands[j].el.contains(grands[i].el)) continue;
        const ox = Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l);
        const oy = Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t);
        if (ox > 6 && oy > 6) {
          alertes.push(`chevauchement : « ${grands[i].texte} » / « ${grands[j].texte} »`);
        }
      }
    }
    return [...new Set(alertes)];
  });
}

async function principal() {
  const donnees = JSON.parse(await fs.readFile(path.join(RACINE, 'data', 'categories.json'), 'utf8'));
  const logo = await marque();
  console.log(`logo  → ${path.relative(RACINE, logo.dest)}`);

  // QR réel, vers le site : il sert dans la maquette de la carte QR.
  const qr = await QRCode.toString(`https://${donnees.marque.site}`, {
    type: 'svg', margin: 0, color: { dark: '#14161c', light: '#0000' },
  });

  const { s, port } = await serveur();
  const navigateur = await chromium.launch({ channel: 'chrome' });
  const page = await navigateur.newPage({
    viewport: { width: 1080, height: 1350 },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${port}/scripts/social/gabarit.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const rapport = [];
  for (const cat of donnees.categories) {
    const dossier = path.join(SORTIE, cat.id);
    await fs.mkdir(dossier, { recursive: true });

    for (const numero of [1, 2, 3]) {
      await page.evaluate(
        (d) => window.rendu(d),
        { marque: donnees.marque, slide3: donnees.slide3, categorie: cat, numero, qr, logo: logo.dataUri },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(90);

      const alertes = await controle(page);
      if (alertes.length) rapport.push(`${cat.id} / slide-${numero} → ${alertes.join(' ; ')}`);

      await page.locator('#scene').screenshot({
        path: path.join(dossier, `slide-${numero}.png`),
        animations: 'disabled',
      });
    }

    await fs.writeFile(path.join(dossier, 'caption.txt'), legende(cat, donnees.marque), 'utf8');
    console.log(`${cat.id.padEnd(22)} 3 diapositives + caption.txt`);
  }

  await navigateur.close();
  s.close();

  await fs.writeFile(path.join(SORTIE, 'index.html'), pageIndex(donnees), 'utf8');
  await fs.writeFile(path.join(SORTIE, 'calendar.md'), calendrier(donnees), 'utf8');
  console.log('\nposts/index.html   — tout le lot sur une page');
  console.log('posts/calendar.md  — ordre de publication');

  console.log('\n— Contrôle de qualité —');
  if (rapport.length === 0) console.log('aucune alerte : cadre, chevauchement, taille de police.');
  else rapport.forEach((l) => console.log(`! ${l}`));
}

principal().catch((e) => { console.error(e); process.exit(1); });
