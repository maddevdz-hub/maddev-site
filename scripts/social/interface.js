/* Dessins, écrans d'interface et téléphone — partagés par le gabarit des
   carrousels (gabarit.html) et celui des vidéos (reel.html). Une seule
   définition : les deux formats ne peuvent pas diverger. */
let n = 0;
const uid = () => 'g' + (++n);

/* ── Pictogrammes au trait, dans le dégradé corail ─────────────────────── */
function picto(tracé) {
  const id = uid();
  return `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="#ff5a5f"/><stop offset="1" stop-color="#ff8a5f"/></linearGradient></defs>
    <g stroke="url(#${id})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      ${tracé}</g></svg>`;
}
const ICONES = {
  canape: () => picto(`<path d="M10 26v-8a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v8"/>
    <path d="M10 26a4 4 0 0 0-4 4v6h36v-6a4 4 0 0 0-4-4"/><path d="M14 26h20"/>
    <path d="M9 36v4"/><path d="M39 36v4"/>`),
  colis: () => picto(`<path d="M24 8l16 7v18l-16 7-16-7V15z"/><path d="M8 15l16 7 16-7"/>
    <path d="M24 22v18"/><path d="M16 11.5l16 7"/>`),
  sac: () => picto(`<path d="M12 17h24l2.5 21a3 3 0 0 1-3 3.4H12.5A3 3 0 0 1 9.5 38z"/>
    <path d="M18 17v-3a6 6 0 0 1 12 0v3"/><path d="M18 25v2"/><path d="M30 25v2"/>`),
  assiette: () => picto(`<circle cx="20" cy="24" r="12"/><circle cx="20" cy="24" r="6"/>
    <path d="M36 9v16"/><path d="M40 9v30"/><path d="M36 25h4"/>`),
  dent: () => picto(`<path d="M24 10c4-2.6 9-2.6 11.6.6 2.6 3.2 1.6 8-.4 13.4-1.4 3.8-1.4 7-2 11-.5 3.4-3.6 3.8-4.6.4-.8-2.8-1-6.4-4.6-6.4s-3.8 3.6-4.6 6.4c-1 3.4-4.1 3-4.6-.4-.6-4-.6-7.2-2-11-2-5.4-3-10.2-.4-13.4C10.4 7.4 20 7.4 24 10z"/>`),
  ciseaux: () => picto(`<circle cx="14" cy="36" r="5"/><circle cx="34" cy="36" r="5"/>
    <path d="M17.6 32.4L36 8"/><path d="M30.4 32.4L12 8"/>`),
  livre: () => picto(`<path d="M24 14C20 10.6 15 9.4 8 10v26c7-.6 12 .6 16 4 4-3.4 9-4.6 16-4V10c-7-.6-12 .6-16 4z"/>
    <path d="M24 14v26"/>`),
  haltere: () => picto(`<path d="M8 19v10"/><path d="M40 19v10"/><path d="M14 14v20"/>
    <path d="M34 14v20"/><path d="M14 24h20"/>`),
  maison: () => picto(`<path d="M8 22L24 9l16 13"/><path d="M12 21v18h24V21"/><path d="M20 39V28h8v11"/>`),
  voiture: () => picto(`<path d="M8 30l3-10a4 4 0 0 1 3.8-2.8h18.4A4 4 0 0 1 37 20l3 10"/>
    <path d="M8 30v6h5"/><path d="M40 30v6h-5"/><path d="M8 30h32"/>
    <circle cx="16" cy="34" r="3.4"/><circle cx="32" cy="34" r="3.4"/>`),
  outils: () => picto(`<path d="M28 12a7 7 0 0 1 9.6 9.6l-18 18-6-6 18-18A7 7 0 0 1 28 12z"/>
    <path d="M14 10l6 6-4 4-6-6z"/><path d="M10 14l-2 6 6 6 6-2"/>`),
  etincelle: () => picto(`<path d="M24 8l3.6 9.6L37 21l-9.4 3.4L24 34l-3.6-9.6L11 21l9.4-3.4z"/>
    <path d="M36 32l1.6 4.4L42 38l-4.4 1.6L36 44l-1.6-4.4L30 38l4.4-1.6z"/>`),
  ampoule: () => picto(`<path d="M18 32a10 10 0 1 1 12 0c-1.6 1.2-2 2.6-2 4h-8c0-1.4-.4-2.8-2-4z"/>
    <path d="M20 40h8"/><path d="M21 44h6"/><path d="M24 6v3"/><path d="M11 13l2 2"/><path d="M37 13l-2 2"/>`),
  anneaux: () => picto(`<circle cx="19" cy="29" r="10"/><circle cx="31" cy="29" r="10"/>
    <path d="M25 13l-3 5h6z"/><path d="M25 13v5"/>`),
};
const coche = (c) => `<svg viewBox="0 0 24 24" fill="none"><path d="M5 12.6l4.6 4.4L19 7.4"
  stroke="${c || '#14161c'}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function logoWhatsApp() {
  return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path fill="#14161c" d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2zm0 1.9a8.1 8.1 0 1 1-4.3 15l-.4-.2-2.6.8.8-2.5-.2-.4A8.1 8.1 0 0 1 12 3.9z"/>
    <path fill="#14161c" d="M9.3 7.4c-.2-.5-.4-.5-.7-.5h-.5c-.2 0-.6.1-.9.4-.3.4-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 1.7 2.8 4.3 3.8 2.1.8 2.5.7 2.9.6.5 0 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.5-.6c.1-.2.2-.3.2-.5s0-.3-.1-.5l-.7-1.7z"/></svg>`;
}
function logoInstagram() {
  const id = uid();
  return `<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop stop-color="#ff5a5f"/><stop offset="1" stop-color="#ff8a5f"/></linearGradient></defs>
    <g stroke="url(#${id})" stroke-width="2" stroke-linecap="round">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><circle cx="12" cy="12" r="4.2"/>
      <path d="M17 7h.01"/></g></svg>`;
}
function iconeGlobe() {
  const id = uid();
  return `<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop stop-color="#ff5a5f"/><stop offset="1" stop-color="#ff8a5f"/></linearGradient></defs>
    <g stroke="url(#${id})" stroke-width="1.9" stroke-linecap="round">
      <circle cx="12" cy="12" r="9"/><path d="M3.4 9h17.2"/><path d="M3.4 15h17.2"/>
      <ellipse cx="12" cy="12" rx="4.1" ry="9"/></g></svg>`;
}

/* ── Les écrans ────────────────────────────────────────────────────────── */
const entete = (titre) => `<div class="ui-tete"><span class="m"><i></i><b>${titre}</b></span>
  <span class="pts"><i></i><i></i><i></i></span></div>`;
const fiche = (t, s) => `<div class="ui-carte"><div class="ui-photo"></div>
  <b>${t}</b><span>${s}</span></div>`;
const rangee = (t, s, fin) => `<div class="ui-rangee"><div class="ui-photo"></div>
  <div class="t"><b>${t}</b><span>${s}</span></div>${fin ? `<span class="fin">${fin}</span>` : ''}</div>`;

const ECRANS = {
  catalogue: () => `<div class="ui">${entete('الكتالوج')}
    <div class="ui-corps">
      <div class="ui-puces"><span class="ui-puce on">الكل</span><span class="ui-puce">صالونات</span>
        <span class="ui-puce">ديكور</span></div>
      <div class="ui-grille">${fiche('اسم المنتج','المقاس واللون')}${fiche('اسم المنتج','المقاس واللون')}
        ${fiche('اسم المنتج','المقاس واللون')}${fiche('اسم المنتج','المقاس واللون')}</div>
      <div class="ui-bouton">تواصل عبر واتساب</div>
    </div></div>`,

  produit: () => `<div class="ui">${entete('صفحة المنتج')}
    <div class="ui-corps">
      <div class="ui-photo" style="height:112px"></div>
      <div class="ui-titre">اسم المنتج</div>
      <div class="ui-note">الوصف القصير للمنتج</div>
      <div class="ui-champ">الاسم الكامل<u>اكتب هنا</u></div>
      <div class="ui-champ actif">رقم الهاتف<u>0X XX XX XX XX</u></div>
      <div class="ui-champ">الولاية<u>اختر</u></div>
      <div class="ui-cod"><i>${coche()}</i>الدفع عند الاستلام</div>
      <div class="ui-bouton">أكّد الطلب</div>
    </div></div>`,

  boutique: () => `<div class="ui">${entete('المتجر')}
    <div class="ui-corps">
      <div class="ui-puces"><span class="ui-puce on">جديد</span><span class="ui-puce">ملابس</span>
        <span class="ui-puce">تجميل</span></div>
      <div class="ui-grille">${fiche('اسم المنتج','المقاس واللون')}${fiche('اسم المنتج','المقاس واللون')}
        ${fiche('اسم المنتج','المقاس واللون')}${fiche('اسم المنتج','المقاس واللون')}</div>
      <div class="ui-cod"><i>${coche()}</i>الدفع عند الاستلام</div>
      <div class="ui-bouton">أكّد الطلب</div>
    </div>
    <div class="ui-pied"><span class="ui-note">التوصيل إلى كل الولايات</span>
      <span class="ui-panier"><i></i>السلّة</span></div></div>`,

  menu: (d) => `<div class="ui">${entete('القائمة')}
    <div class="ui-corps">
      <div class="ui-qr">${d.qr || ''}</div>
      <div class="ui-note" style="text-align:center">امسح الرمز لفتح القائمة</div>
      <div class="ui-puces"><span class="ui-puce on">مشروبات</span><span class="ui-puce">أطباق</span>
        <span class="ui-puce">حلويات</span></div>
      ${rangee('اسم الطبق','المكوّنات')}${rangee('اسم الطبق','المكوّنات')}
      <div class="ui-bouton">تعديل من الهاتف</div>
    </div></div>`,

  rendezvous: () => `<div class="ui">${entete('المواعيد')}
    <div class="ui-corps">
      <div class="ui-puces"><span class="ui-puce">الأحد</span><span class="ui-puce on">الاثنين</span>
        <span class="ui-puce">الثلاثاء</span></div>
      <div class="ui-note">الخدمة</div>
      <div class="ui-puces"><span class="ui-puce on">كشف</span><span class="ui-puce">متابعة</span></div>
      <div class="ui-note">الأوقات المتاحة</div>
      <div class="ui-grille">
        <div class="ui-champ ltr-num" style="justify-content:center">09:00</div>
        <div class="ui-champ ltr-num" style="justify-content:center">10:30</div>
        <div class="ui-champ actif ltr-num" style="justify-content:center">14:00</div>
        <div class="ui-champ ltr-num" style="justify-content:center">15:30</div>
      </div>
      <div class="ui-cod"><i>${coche()}</i>تذكير عبر واتساب</div>
      <div class="ui-bouton">أكّد الموعد</div>
    </div></div>`,

  inscriptions: () => `<div class="ui">${entete('استمارة التسجيل')}
    <div class="ui-corps">
      <div class="ui-champ">اسم الطالب<u>اكتب هنا</u></div>
      <div class="ui-champ">رقم الوليّ<u>0X XX XX XX XX</u></div>
      <div class="ui-champ">المستوى<u>اختر</u></div>
      <div class="ui-champ actif">الفوج<u>الفوج أ</u></div>
      <div class="ui-note">الأفواج</div>
      <div class="ui-puces"><span class="ui-puce on">الفوج أ</span><span class="ui-puce">الفوج ب</span>
        <span class="ui-puce">الفوج ج</span></div>
      <div class="ui-bouton">سجّل الآن</div>
    </div></div>`,

  abonnements: () => `<div class="ui">${entete('المنتسبون')}
    <div class="ui-corps">
      <div class="ui-puces"><span class="ui-puce on">الاشتراكات</span><span class="ui-puce">الحصص</span></div>
      ${rangee('اسم المنتسب','اشتراك شهري','نشِط')}
      ${rangee('اسم المنتسب','اشتراك شهري','ينتهي قريبًا')}
      <div class="ui-note">حصص اليوم</div>
      <div class="ui-puces"><span class="ui-puce">صباحًا</span><span class="ui-puce on">مساءً</span></div>
      <div class="ui-bouton">حجز حصّة</div>
    </div></div>`,

  annonces: () => `<div class="ui">${entete('العروض')}
    <div class="ui-corps">
      <div class="ui-champ">ابحث<u>الولاية، النوع…</u></div>
      <div class="ui-puces"><span class="ui-puce on">بيع</span><span class="ui-puce">كراء</span>
        <span class="ui-puce">الغرف</span></div>
      ${rangee('عنوان العرض','الولاية · عدد الغرف')}
      ${rangee('عنوان العرض','الولاية · عدد الغرف')}
      ${rangee('عنوان العرض','الولاية · عدد الغرف')}
      <div class="ui-bouton">تواصل عبر واتساب</div>
    </div></div>`,

  'annonces-auto': () => `<div class="ui">${entete('عروض السيارات')}
    <div class="ui-corps">
      <div class="ui-champ">ابحث<u>العلامة، السنة…</u></div>
      <div class="ui-puces"><span class="ui-puce on">الكل</span><span class="ui-puce">العلامة</span>
        <span class="ui-puce">السنة</span></div>
      <div class="ui-carte"><div class="ui-photo" style="height:120px"></div>
        <b>العلامة والطراز</b><span>السنة · الوقود · الحالة</span></div>
      ${rangee('العلامة والطراز','السنة · الوقود')}
      <div class="ui-bouton">طلب معاينة</div>
    </div></div>`,

  recherche: () => `<div class="ui">${entete('نتيجة البحث')}
    <div class="ui-corps">
      <div class="ui-champ">مهنتك + مدينتك<u>بحث</u></div>
      <div class="ui-carte" style="border-color:rgba(255,138,95,.55);background:rgba(255,90,95,.08)">
        <b style="font-size:20px">اسم نشاطك</b>
        <span>المهنة · المنطقة · أوقات العمل</span>
        <span style="color:#ff8a5f;font-weight:700">موقعك الرسمي</span>
      </div>
      <div class="ui-rangee"><div class="t"><b>نتيجة أخرى</b><span>بلا موقع</span></div></div>
      <div class="ui-plan" style="height:118px"><i class="r1"></i><i class="r2"></i><i class="r3"></i>
        <span class="ui-epingle"></span></div>
      <div class="ui-bouton">اتصل الآن</div>
    </div></div>`,

  identite: (d) => `<div class="ui">${entete('الهوية')}
    <div class="ui-corps" style="gap:16px">
      <div class="ui-sceau" style="display:flex;align-items:center;justify-content:center">
        <img src="${d.logo}" alt="" style="width:50px"></div>
      <div class="ui-titre" style="text-align:center">اسم نشاطك</div>
      <div class="ui-nuances"><i style="background:#ff5a5f"></i><i style="background:#ff8a5f"></i>
        <i style="background:#f7f6f4"></i><i style="background:#2a2e39"></i></div>
      <div class="ui-note" style="text-align:center">الألوان والخطوط</div>
      <div class="ui-carte"><div class="ui-photo" style="height:92px"></div>
        <b>الموقع التعريفي</b><span>من نحن · الخدمات · اتصل بنا</span></div>
      <div class="ui-bouton">افتح الموقع</div>
    </div></div>`,

  application: (d) => `<div class="ui">
    <div class="ui-accueil">
      <div class="ui-appli on"><i><img src="${d.logo}" alt=""></i><span>تطبيقك</span></div>
      ${Array.from({length:7},()=>'<div class="ui-appli"><i></i><span>&nbsp;</span></div>').join('')}
    </div>
    <div class="ui-corps" style="padding-top:8px">
      <div class="ui-champ actif">إضافة إلى الشاشة الرئيسية<u>تثبيت</u></div>
      <div class="ui-carte"><div class="ui-photo" style="height:62px"></div>
        <b>الوظيفة الأهم أولًا</b><span>ثم نضيف الباقي على مراحل</span></div>
      <div class="ui-cod"><i>${coche()}</i>أندرويد وآيفون</div>
      <div class="ui-bouton">ابدأ</div>
    </div></div>`,

  invitation: () => `<div class="ui">${entete('الدعوة')}
    <div class="ui-corps" style="gap:14px">
      <div class="ui-titre" style="text-align:center">اسم العريس واسم العروس</div>
      <div class="ui-note" style="text-align:center">التاريخ · القاعة</div>
      <div class="ui-compte"><div>––<small>يوم</small></div><div>––<small>ساعة</small></div>
        <div>––<small>دقيقة</small></div><div>––<small>ثانية</small></div></div>
      <div class="ui-plan" style="height:124px"><i class="r1"></i><i class="r2"></i><i class="r3"></i>
        <span class="ui-epingle"></span></div>
      <div class="ui-note" style="text-align:center">هل ستحضر؟</div>
      <div class="ui-grille">
        <div class="ui-champ actif" style="justify-content:center">نعم</div>
        <div class="ui-champ" style="justify-content:center">لا</div>
      </div>
    </div></div>`,
};

/** Le téléphone, son écran, la carte flottante et l'étiquette d'exemple.
 *  La hauteur de l'écran découle de la largeur : le rapport reste celui de
 *  la taille canonique (364 × 620). */
function appareil(d, { largeur, angle, carte, badge }) {
  const ecran = (ECRANS[d.categorie.maquette] || ECRANS.catalogue)(d);
  const c = d.categorie.carte;
  const k = (largeur - 26) / 364;
  return `
    <div class="tel" style="width:${largeur}px;transform:${angle}">
      <div class="encoche"></div>
      <div class="ecran" style="height:${Math.round(620 * k)}px">
        <div class="zoom" style="transform:scale(${k.toFixed(4)})">${ecran}</div>
      </div>
    </div>
    ${carte ? `<div class="flottant" style="${carte}">
      <div class="ent"><i></i><b>${c.titre}</b></div>
      ${c.lignes.map(([g, dr]) => `<div class="l">${g}<span>${dr}</span></div>`).join('')}
    </div>` : ''}
    <div class="badge-ex" style="${badge}">${d.marque.exemple}</div>`;
}
