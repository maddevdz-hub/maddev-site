import type { Bilingual } from '@/content/services';

/**
 * « نصنع للهاتف أوّلًا / Pensé d'abord pour le téléphone » — section de
 * l'accueil, juste après le rail « Nos travaux ».
 * Textes validés par le propriétaire (novembre 2026), copiés tels quels.
 */

export type IconeAtout = 'pouce' | 'eclair' | 'message' | 'lecture';

export const telephoneDabord = {
  surtitre: { ar: 'طريقتنا', fr: 'Notre méthode' },
  titre: { ar: 'نصنع للهاتف ', fr: 'Pensé d’abord ' },
  titreAccent: { ar: 'أوّلًا', fr: 'pour le téléphone' },
  chapeau: {
    ar: 'زبونك يجدك ويطلب منك من هاتفه، في الطريق أو في المقهى. لذلك نبدأ كل موقع من شاشة الهاتف، ثم نوسّعه للحاسوب.',
    fr: 'Vos clients vous trouvent et commandent depuis leur téléphone, dans la rue ou au café. Chaque site commence donc par l’écran du téléphone, puis s’élargit à l’ordinateur.',
  },
  atouts: [
    {
      icone: 'pouce',
      titre: { ar: 'تحت الإبهام', fr: 'Sous le pouce' },
      texte: {
        ar: 'زر الطلب وواتساب في أسفل الشاشة، حيث يصل الإبهام.',
        fr: 'Le bouton de commande et WhatsApp en bas de l’écran, là où va le pouce.',
      },
    },
    {
      icone: 'eclair',
      titre: { ar: 'سريع حتى على 4G', fr: 'Rapide même en 4G' },
      texte: {
        ar: 'صور خفيفة وصفحات تفتح دون انتظار.',
        fr: 'Des images légères, des pages qui s’ouvrent sans attendre.',
      },
    },
    {
      icone: 'message',
      titre: { ar: 'رسالة جاهزة', fr: 'Un message prêt' },
      texte: {
        ar: 'الطلب أو السؤال يصلك على واتساب، دون استمارات طويلة.',
        fr: 'La commande ou la question vous arrive sur WhatsApp, sans long formulaire.',
      },
    },
    {
      icone: 'lecture',
      titre: { ar: 'يُقرأ دون تكبير', fr: 'Lisible sans zoomer' },
      texte: {
        ar: 'خط واضح وأزرار كبيرة، بالعربية والفرنسية.',
        fr: 'Un texte net et de grands boutons, en arabe et en français.',
      },
    },
  ] satisfies { icone: IconeAtout; titre: Bilingual; texte: Bilingual }[],
  etiquettePouce: { ar: 'منطقة الإبهام', fr: 'Zone du pouce' },
  bouton: { ar: 'جرّب أعمالنا من هاتفك', fr: 'Essayez nos travaux sur votre téléphone' },
  note: { ar: 'شاشات من أعمالنا ومن نماذجنا التجريبية.', fr: 'Écrans tirés de nos travaux et de nos démos.' },
  qr: {
    url: 'https://carte-bba-p7.vercel.app',
    legende: { ar: 'امسح وجرّب المنيو الذي تراه', fr: 'Scannez pour essayer la carte affichée' },
  },
};

const img = (nom: string) => `/accueil/telephones/${nom}.webp`;

/** Les trois colonnes qui défilent (npm run telephones:accueil). */
export const colonnesTelephones: string[][] = [
  [img('urbex'), img('nada-accueil'), img('showroom')],
  [img('nada-fiche'), img('el-yasmine'), img('menu')],
  [img('nada-registre'), img('urbex-whatsapp'), img('showroom')],
];

export const telephoneCentral = img('urbex');
