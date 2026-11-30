/**
 * Page Confidentialité (/fr/confidentialite, /ar/confidentialite).
 *
 * Texte validé par le propriétaire le 30 novembre 2026. Il décrit ce que fait
 * réellement le code : route /api/contact (envoi par Resend, limite de débit
 * en mémoire sur l'IP), cookie `maddev_locale`, liens wa.me. Toute évolution
 * de ces points doit se refléter ici.
 */
import type { Locale } from '@/i18n/config';

type Texte = Record<Locale, string>;

export const confidentialite: {
  meta: { titre: Texte; description: Texte };
  titre: Texte;
  miseAJour: Texte;
  intro: Texte;
  lienPied: Texte;
  sections: { id: string; titre: Texte; texte: Texte }[];
} = {
  meta: {
    titre: { fr: 'Confidentialité — MADDEV', ar: 'سياسة الخصوصية — MADDEV' },
    description: {
      fr: 'Ce que le site MADDEV fait de vos informations : formulaire, WhatsApp, cookie de langue, durée de conservation et vos droits.',
      ar: 'ما يفعله موقع MADDEV بمعلوماتك: الاستمارة، وواتساب، وملفّ تعريف الارتباط الخاص باللغة، ومدّة الاحتفاظ، وحقوقك.',
    },
  },
  titre: { fr: 'Confidentialité', ar: 'سياسة الخصوصية' },
  miseAJour: { fr: 'Dernière mise à jour : 30 novembre 2026', ar: 'آخر تحديث: 30 نوفمبر 2026' },
  intro: {
    fr: 'Cette page dit ce que le site MADDEV fait de vos informations. En bref : nous ne recevons que ce que vous nous envoyez vous-même, et nous ne l’utilisons que pour vous répondre.',
    ar: 'توضّح هذه الصفحة ما يفعله موقع MADDEV بمعلوماتك. باختصار: لا يصلنا إلا ما ترسله إلينا بنفسك، ولا نستعمله إلا للردّ عليك.',
  },
  lienPied: { fr: 'Confidentialité', ar: 'الخصوصية' },
  sections: [
    {
      id: 'formulaire',
      titre: { fr: 'Le formulaire de contact', ar: 'استمارة التواصل' },
      texte: {
        fr: 'Quand vous envoyez le formulaire (ou le résultat du configurateur), nous recevons : votre nom, votre e-mail ou votre numéro de téléphone, le service qui vous intéresse, votre message, la langue du site et, le cas échéant, le budget indiqué et la recommandation du configurateur. Ces informations arrivent par e-mail, via le service d’envoi Resend, à l’adresse maddev.dz@gmail.com. Elles servent uniquement à vous répondre. Nous ne les vendons pas et ne les partageons avec personne.',
        ar: 'عندما ترسل الاستمارة (أو نتيجة المُوجِّه)، تصلنا: اسمك، وبريدك الإلكتروني أو رقم هاتفك، والخدمة التي تهمّك، ورسالتك، ولغة الموقع، وعند الاقتضاء الميزانية التي حدّدتها وتوصية المُوجِّه. تصلنا هذه المعلومات بالبريد الإلكتروني عبر خدمة الإرسال Resend، على العنوان maddev.dz@gmail.com. نستعملها للردّ عليك فقط، ولا نبيعها ولا نشاركها مع أيّ طرف.',
      },
    },
    {
      id: 'whatsapp',
      titre: { fr: 'WhatsApp', ar: 'واتساب' },
      texte: {
        fr: 'Les boutons WhatsApp, y compris « Un avis gratuit sur votre page », ouvrent l’application avec un message prérempli. Rien ne part tant que vous n’appuyez pas sur « Envoyer » dans WhatsApp. La conversation relève ensuite des règles de WhatsApp.',
        ar: 'تفتح أزرار واتساب، ومنها «فحص مجاني لصفحتك»، التطبيقَ برسالة جاهزة. لا يُرسَل شيء ما لم تضغط أنت على «إرسال» داخل واتساب، وتخضع المحادثة بعد ذلك لقواعد واتساب.',
      },
    },
    {
      id: 'cookies',
      titre: { fr: 'Cookies et mesure d’audience', ar: 'ملفات تعريف الارتباط وقياس الزيارات' },
      texte: {
        fr: 'Le site dépose un seul cookie, maddev_locale, qui retient la langue choisie (arabe ou français) pendant un an. Aucun cookie publicitaire, aucun outil de mesure d’audience, aucun pixel de suivi.',
        ar: 'لا يضع الموقع إلا ملفّ تعريف ارتباط واحدًا، maddev_locale، يحفظ اللغة التي اخترتها (العربية أو الفرنسية) مدّة سنة. لا ملفات إعلانية، ولا أدوات لقياس الزيارات، ولا وسوم تتبّع.',
      },
    },
    {
      id: 'technique',
      titre: { fr: 'Données techniques', ar: 'البيانات التقنية' },
      texte: {
        fr: 'Pour éviter les abus, l’adresse IP est lue au moment de l’envoi du formulaire afin de bloquer les envois répétés (3 en 10 minutes). Elle reste temporairement dans la mémoire du serveur et n’est écrite nulle part : ni base de données, ni e-mail. Le site est hébergé par Vercel, qui tient ses propres journaux techniques.',
        ar: 'للحدّ من الإساءة، يُقرأ عنوان IP لحظةَ إرسال الاستمارة لمنع الإرسال المتكرّر (3 مرات في 10 دقائق). يبقى مؤقّتًا في ذاكرة الخادم، ولا يُكتب في أيّ مكان: لا في قاعدة بيانات ولا في بريد. الموقع مستضاف لدى Vercel، التي تحتفظ بسجلّاتها التقنية الخاصة.',
      },
    },
    {
      id: 'conservation',
      titre: { fr: 'Durée de conservation', ar: 'مدّة الاحتفاظ' },
      texte: {
        fr: 'Les messages reçus sont conservés 12 mois après le dernier échange, puis supprimés.',
        ar: 'نحتفظ بالرسائل الواردة 12 شهرًا بعد آخر تواصل بيننا، ثم نحذفها.',
      },
    },
    {
      id: 'droits',
      titre: { fr: 'Vos droits', ar: 'حقوقك' },
      texte: {
        fr: 'Vous pouvez demander à consulter, corriger ou supprimer les informations que vous nous avez envoyées en écrivant à maddev.dz@gmail.com.',
        ar: 'يمكنك أن تطلب الاطلاع على المعلومات التي أرسلتها إلينا أو تصحيحها أو حذفها، بمراسلتنا على maddev.dz@gmail.com.',
      },
    },
  ],
};
