import type { Bilingual } from '@/content/services';

/**
 * Étude de cas URBEX — tout le texte de /{fr,ar}/etudes-de-cas/urbex.
 *
 * STATUT (CONTEXTE.md, §5) : proposition conçue pour URBEX Food & Snacks,
 * publiée avec l'accord écrit du gérant. URBEX n'est PAS client : jamais
 * « client », « réalisation » ni « référence » ici. Aucune statistique de
 * résultat — le menu n'est pas en ligne chez eux. Les chiffres cités sont
 * des faits publics relevés en novembre 2026.
 *
 * Arabe standard, relu deux fois (césures, ponctuation, sens de lecture).
 * Français : espaces insécables devant « ? : ; ! » et dans les guillemets,
 * posées à l'affichage par `fr()` dans la page — aucune ligne ne commence
 * par une ponctuation.
 */

export const DEMO_URBEX = 'https://carte-bba-p7.vercel.app';

const img = (nom: string) => `/etudes-de-cas/urbex/${nom}.webp`;

/** Captures 390 px de la démo, 600 × 1298 en WebP (npm run etude:urbex). */
export const capturesUrbex = {
  accueil: img('accueil'),
  modes: img('modes'),
  filtres: img('filtres'),
  unGeste: img('un-geste'),
  recuQuartier: img('recu-quartier'),
  envoi: img('envoi-whatsapp'),
  etoiles: img('etoiles'),
  table: img('table'),
  aEmporter: img('a-emporter'),
} as const;
export const CAPTURE = { width: 600, height: 1298 } as const;

const brut = {
  meta: {
    title: {
      fr: 'URBEX : étude de cas d’un menu qui prend la commande — MADDEV',
      ar: 'URBEX: دراسة حالة لقائمة تستقبل الطلب — MADDEV',
    },
    description: {
      fr: 'Proposition conçue pour URBEX Food & Snacks à Bordj Bou Arréridj, publiée avec l’accord du gérant : un menu sur téléphone qui envoie la commande complète par WhatsApp.',
      ar: 'مقترح صمّمناه لـ URBEX Food & Snacks في برج بوعريريج، يُنشر بموافقة صاحب المطعم: قائمة على الهاتف ترسل الطلب كاملًا عبر واتساب.',
    },
  },

  /** La formule imposée, partout où le projet apparaît. */
  mention: {
    fr: 'Étude de cas — proposition conçue pour URBEX, publiée avec l’accord du gérant',
    ar: 'دراسة حالة — مقترح صمّمناه لـ URBEX، يُنشر بموافقة صاحب المطعم',
  },

  entete: {
    titre: { fr: 'URBEX sur le téléphone de chaque client', ar: 'URBEX على هاتف كل زبون' },
    sousTitre: {
      fr: 'URBEX Food & Snacks, à Bordj Bou Arréridj, vend des pizzas et des calzones sept jours sur sept. Nous lui avons proposé un menu en ligne où le client choisit seul, puis envoie une commande complète par WhatsApp.',
      ar: 'يبيع URBEX Food & Snacks في برج بوعريريج البيتزا والكالزون سبعة أيام في الأسبوع. اقترحنا عليه قائمة على الإنترنت يختار فيها الزبون بنفسه، ثم يرسل طلبه كاملًا عبر واتساب.',
    },
    bouton: { fr: 'Essayer la démo', ar: 'جرّب النموذج' },
    noteDemo: {
      fr: 'La démo est une proposition : ce n’est pas encore le menu officiel d’URBEX.',
      ar: 'النموذج مقترح، وليس بعد القائمة الرسمية لـ URBEX.',
    },
  },

  constat: {
    titre: { fr: 'Ce que nous avons constaté', ar: 'ما لاحظناه' },
    intro: {
      fr: 'Des faits publics, relevés sur la page Instagram d’URBEX et dans ses publications, en novembre 2026.',
      ar: 'وقائع منشورة للعموم، جمعناها من صفحة URBEX على إنستغرام ومن منشوراته، في نوفمبر 2026.',
    },
    faits: [
      { valeur: '19 000+', libelle: { fr: 'abonnés sur Instagram (novembre 2026)', ar: 'متابع على إنستغرام (نوفمبر 2026)' } },
      { valeur: '7/7', libelle: { fr: 'ouvert tous les jours de la semaine', ar: 'مفتوح كل أيام الأسبوع' } },
      { valeur: '31', libelle: { fr: 'plats, avec deux sauces et deux tailles', ar: 'طبقًا، بصلصتين وحجمين' } },
      { valeur: '3', libelle: { fr: 'numéros pour commander', ar: 'أرقام للطلب' } },
      { valeur: '5', libelle: { fr: 'zones de livraison', ar: 'مناطق توصيل' } },
      { valeur: { fr: 'Images', ar: 'صور' }, libelle: { fr: 'le menu, publié en images dans les stories', ar: 'القائمة منشورة صورًا في القصص' } },
    ],
    titreDifficultes: {
      fr: 'Aux heures de pointe, quatre difficultés',
      ar: 'في أوقات الذروة، أربع صعوبات',
    },
    difficultes: [
      {
        titre: { fr: 'Des questions avant chaque commande', ar: 'أسئلة قبل كل طلب' },
        texte: {
          fr: 'Quelle taille ? Quelle sauce ? Combien pour la livraison ? Chaque client pose les mêmes questions avant de commander.',
          ar: 'أي حجم؟ أي صلصة؟ كم يكلّف التوصيل؟ يطرح كل زبون الأسئلة نفسها قبل أن يطلب.',
        },
      },
      {
        titre: { fr: 'Des lignes occupées, des commandes dictées', ar: 'خطوط مشغولة وطلبات تُملى' },
        texte: {
          fr: 'Trois numéros, mais chaque commande se dicte au téléphone, article par article, et la ligne reste occupée pendant ce temps.',
          ar: 'ثلاثة أرقام، لكن كل طلب يُملى بالهاتف صنفًا صنفًا، ويبقى الخط مشغولًا طوال ذلك.',
        },
      },
      {
        titre: { fr: 'Chaque nouveau prix, une nouvelle image', ar: 'كل سعر جديد يتطلّب صورة جديدة' },
        texte: {
          fr: 'Le menu est une image : changer un prix ou ajouter un plat oblige à refaire le visuel et à le republier.',
          ar: 'القائمة صورة: تغيير سعر أو إضافة طبق يعني إعادة تصميمها ونشرها من جديد.',
        },
      },
      {
        titre: { fr: 'Google ne lit pas les images', ar: 'غوغل لا يقرأ الصور' },
        texte: {
          fr: 'Les noms des plats et leurs prix, enfermés dans une image, ne sont pas lus comme du texte par Google.',
          ar: 'أسماء الأطباق وأسعارها، حين تكون داخل صورة، لا يقرؤها غوغل كنص.',
        },
      },
    ],
  },

  solution: {
    titre: { fr: 'La solution, en quatre étapes', ar: 'الحل في أربع خطوات' },
    etapes: [
      {
        titre: { fr: 'Ouvrir le lien', ar: 'فتح الرابط' },
        texte: {
          fr: 'Depuis la bio Instagram, ou en scannant le QR code posé sur la table.',
          ar: 'من رابط السيرة على إنستغرام، أو بمسح رمز QR الموضوع على الطاولة.',
        },
        capture: 'accueil',
      },
      {
        titre: { fr: 'Choisir en un geste', ar: 'الاختيار بلمسة' },
        texte: {
          fr: 'Un plat s’ajoute d’un geste ; sauce, taille et suppléments se choisissent sur la même fiche.',
          ar: 'يُضاف الطبق بلمسة واحدة، وتُختار الصلصة والحجم والإضافات في البطاقة نفسها.',
        },
        capture: 'unGeste',
      },
      {
        titre: { fr: 'Choisir le mode de retrait', ar: 'اختيار طريقة الاستلام' },
        texte: {
          fr: 'Livraison, à emporter ou sur place : le client le dit avant de commander, et la livraison se calcule selon son quartier.',
          ar: 'توصيل، أو أخذه معه، أو في المحل: يحدّد الزبون ذلك قبل الطلب، ويُحسب التوصيل حسب حيّه.',
        },
        capture: 'modes',
      },
      {
        titre: { fr: 'La commande arrive complète', ar: 'الطلب يصل كاملًا' },
        texte: {
          fr: 'Un seul message WhatsApp au restaurant : plats, options, quartier, adresse et total. Plus aucune question à poser.',
          ar: 'رسالة واتساب واحدة تصل إلى المطعم: الأطباق والخيارات والحي والعنوان والمجموع. لا حاجة إلى أي سؤال.',
        },
        capture: 'envoi',
      },
    ] as const,
    titreMessage: { fr: 'Le message que reçoit URBEX', ar: 'الرسالة التي تصل إلى URBEX' },
    /** Le message tel que la démo le compose (version de chaque langue). */
    message: {
      fr: [
        'Nouvelle commande — URBEX #148',
        'Mode : Livraison',
        'Quartier : مروانة (Zone 3)',
        'Adresse : عمارة 12، قرب المسجد',
        '',
        '1× Margherita (Sauce rouge · L · + Gruyère) — 1050 DA',
        '1× 2 saisons au choix (Sauce blanche · XL · Poulet haché + Merguez) — 2400 DA',
        '1× Pizza URBEX Supreme — 3500 DA',
        '2× Boisson gazeuse (grande) — 300 DA',
        '',
        'Sous-total : 7250 DA',
        'Livraison : 250 DA',
        '(Le prix peut augmenter dans certains cas)',
        '',
        'Total : 7500 DA',
      ],
      ar: [
        'طلب جديد — URBEX #148',
        'الطريقة: توصيل',
        'الحي: مروانة (المنطقة 3)',
        'العنوان: عمارة 12، قرب المسجد',
        '',
        '1× مارغاريت (صلصة حمراء · L · + قريار) — 1050 دج',
        '1× 2 فصول (إختياري) (صلصة بيضاء · XL · دجاج مفروم + مرقاز) — 2400 دج',
        '1× بيتزا ايرباكس سيبرام — 3500 دج',
        '2× مشروب غازي كبير — 300 دج',
        '',
        'المجموع الفرعي: 7250 دج',
        'التوصيل: 250 دج',
        '(السعر قابل للزيادة في بعض الحالات)',
        '',
        'المجموع: 7500 دج',
      ],
    },
  },

  emporter: {
    titre: { fr: 'Commander avant d’arriver', ar: 'اطلب قبل أن تصل' },
    texte: {
      fr: 'En mode « à emporter », le client choisit son heure de retrait : la commande part, la cuisine la prépare, elle est prête quand il entre.',
      ar: 'في وضع «آخذه معي»، يختار الزبون وقت مروره: يُرسَل الطلب، فيحضّره المطبخ، ويكون جاهزًا حين يدخل.',
    },
    frise: [
      {
        heure: '20:00',
        texte: {
          fr: 'Le client commande depuis son téléphone et choisit « dans 30 minutes ».',
          ar: 'يطلب الزبون من هاتفه ويختار «بعد 30 دقيقة».',
        },
      },
      {
        heure: '20:01',
        texte: {
          fr: 'URBEX reçoit le message complet, avec l’heure de retrait.',
          ar: 'يتلقّى URBEX الرسالة كاملة، مع وقت الاستلام.',
        },
      },
      {
        heure: '20:30',
        texte: {
          fr: 'Le client arrive : sa commande est prête, il n’attend pas.',
          ar: 'يصل الزبون: طلبه جاهز، ولا ينتظر.',
        },
      },
    ],
  },

  client: {
    titre: { fr: 'Ce que trouve le client', ar: 'ما يجده الزبون' },
    fonctions: [
      { titre: { fr: 'Un geste', ar: 'بلمسة واحدة' }, texte: { fr: 'Un plat ajouté d’un seul geste, sans formulaire.', ar: 'يُضاف الطبق بلمسة واحدة، دون أي استمارة.' } },
      { titre: { fr: 'Recherche et filtres', ar: 'البحث والتصفية' }, texte: { fr: 'Chercher « merguez » ou « thon », filtrer par sauce, par garniture ou par budget.', ar: 'ابحث عن «مرقاز» أو «تونة»، وصفِّ حسب الصلصة أو المكوّنات أو الميزانية.' } },
      { titre: { fr: 'Le quartier par son nom', ar: 'الحيّ باسمه' }, texte: { fr: 'Le client choisit son quartier dans une liste ; la zone et le prix de livraison suivent.', ar: 'يختار الزبون حيّه من قائمة، فتُحدَّد المنطقة وسعر التوصيل تلقائيًا.' } },
      { titre: { fr: 'Un reçu', ar: 'وصل' }, texte: { fr: 'Avant d’envoyer, il relit sa commande sous forme de reçu, total compris.', ar: 'قبل الإرسال، يراجع طلبه في شكل وصل، مع المجموع.' } },
      { titre: { fr: 'Recommander', ar: 'إعادة الطلب' }, texte: { fr: 'Sa dernière commande se relance en un geste.', ar: 'يُعاد آخر طلب بلمسة واحدة.' } },
      { titre: { fr: 'Partager', ar: 'المشاركة' }, texte: { fr: 'Chaque plat a son lien, à envoyer à un ami.', ar: 'لكل طبق رابطه، يُرسَل إلى صديق.' } },
      { titre: { fr: 'Arabe et français', ar: 'العربية والفرنسية' }, texte: { fr: 'Le menu complet dans les deux langues.', ar: 'القائمة كاملة باللغتين.' } },
      { titre: { fr: 'Conçu pour le téléphone', ar: 'مصمَّم للهاتف' }, texte: { fr: 'Pensé pour une seule main, lisible même sur un petit écran.', ar: 'مصمَّم ليُستعمل بيد واحدة، وواضح حتى على شاشة صغيرة.' } },
    ],
  },

  restaurant: {
    titre: { fr: 'Ce que gagne le restaurant', ar: 'ما يكسبه المطعم' },
    gains: [
      {
        titre: { fr: 'Les bonnes notes vers Google', ar: 'التقييمات الجيدة إلى غوغل' },
        texte: {
          fr: 'Après la commande, le client note sa pizza. Quatre ou cinq étoiles : il est invité à laisser un avis sur Google.',
          ar: 'بعد الطلب، يقيّم الزبون البيتزا. أربع نجوم أو خمس: يُدعى إلى ترك تقييم على غوغل.',
        },
      },
      {
        titre: { fr: 'Les notes basses au gérant seul', ar: 'التقييمات المنخفضة لصاحب المطعم وحده' },
        texte: {
          fr: 'D’une à trois étoiles : la remarque arrive au gérant, et il sait ce qu’il faut corriger.',
          ar: 'من نجمة إلى ثلاث: تصل الملاحظة إلى صاحب المطعم، فيعرف ما يجب تحسينه.',
        },
      },
      {
        titre: { fr: 'Des abonnés qui commandent', ar: 'متابعون يطلبون' },
        texte: {
          fr: 'Le lien dans la bio permet aux abonnés de commander directement depuis Instagram, sans envoyer de message.',
          ar: 'رابط السيرة يتيح للمتابعين الطلب مباشرة من إنستغرام، دون إرسال أي رسالة.',
        },
      },
      {
        titre: { fr: 'Moins d’appels', ar: 'مكالمات أقل' },
        texte: {
          fr: 'Prix, tailles, sauces et frais de livraison sont sur le menu, et la commande arrive écrite : il y a moins de raisons d’appeler.',
          ar: 'الأسعار والأحجام والصلصات ومصاريف التوصيل موجودة في القائمة، والطلب يصل مكتوبًا: فتقلّ أسباب الاتصال.',
        },
      },
    ],
  },

  qr: {
    titre: { fr: 'Le QR code', ar: 'رمز QR' },
    intro: {
      fr: 'Deux codes réels, à scanner avec votre téléphone : le menu, et le menu de la table 1.',
      ar: 'رمزان حقيقيان، امسحهما بهاتفك: القائمة، وقائمة الطاولة 1.',
    },
    codes: [
      { src: '/etudes-de-cas/urbex/qr-demo.svg', legende: { fr: 'La démo', ar: 'النموذج' }, lien: DEMO_URBEX },
      { src: '/etudes-de-cas/urbex/qr-table-1.svg', legende: { fr: 'Table 1', ar: 'الطاولة 1' }, lien: `${DEMO_URBEX}/?table=1` },
    ],
    raisons: [
      { titre: { fr: 'Sans application', ar: 'دون تطبيق' }, texte: { fr: 'Un scan avec l’appareil photo suffit, rien à installer.', ar: 'يكفي المسح بالكاميرا، دون تثبيت أي شيء.' } },
      { titre: { fr: 'Sur chaque table, numérotée', ar: 'على كل طاولة مرقّمة' }, texte: { fr: 'Le numéro de la table figure dans la commande : on sait où porter les plats.', ar: 'رقم الطاولة يظهر في الطلب: فيُعرف أين تُقدَّم الأطباق.' } },
      { titre: { fr: 'Sur les boîtes et les sacs', ar: 'على العلب والأكياس' }, texte: { fr: 'Le client qui a commandé une fois retrouve le menu chez lui.', ar: 'الزبون الذي طلب مرة يجد القائمة في بيته.' } },
      { titre: { fr: 'Sur la vitrine et le comptoir', ar: 'على الواجهة والمنضدة' }, texte: { fr: 'Les passants consultent le menu, même quand le restaurant est plein.', ar: 'يطّلع المارّة على القائمة، حتى حين يكون المحل ممتلئًا.' } },
      { titre: { fr: 'Un menu jamais réimprimé', ar: 'قائمة لا تُعاد طباعتها' }, texte: { fr: 'Le code ne change pas : un nouveau prix se met à jour en ligne, sans rien réimprimer.', ar: 'الرمز لا يتغيّر: السعر الجديد يُحدَّث على الإنترنت دون إعادة طباعة أي شيء.' } },
      { titre: { fr: 'Flyers et stories', ar: 'المطويات والقصص' }, texte: { fr: 'Le même code, sur un flyer ou dans une story, mène au même menu.', ar: 'الرمز نفسه، على مطوية أو في قصة، يقود إلى القائمة نفسها.' } },
    ],
  },

  suite: {
    titre: { fr: 'Les prochaines étapes prévues', ar: 'الخطوات القادمة المقرّرة' },
    note: {
      fr: 'Rien de cela n’est encore en place : c’est la suite proposée au gérant.',
      ar: 'لا شيء من هذا قائم بعد: إنها التتمة التي اقترحناها على صاحب المطعم.',
    },
    etapes: [
      { fr: 'Les vraies photos et une vidéo des plats', ar: 'صور حقيقية للأطباق ومقطع فيديو' },
      { fr: 'Le référencement Google du menu', ar: 'تحسين ظهور القائمة على غوغل' },
      { fr: 'La mise à jour des prix depuis le téléphone du gérant', ar: 'تحديث الأسعار من هاتف صاحب المطعم' },
      { fr: 'Des codes pour les influenceurs', ar: 'رموز خاصة بالمؤثرين' },
      { fr: 'La commande de groupe', ar: 'الطلب الجماعي' },
      { fr: 'Le QR code sur les emballages', ar: 'رمز QR على علب التغليف' },
      { fr: 'Le « choix URBEX »', ar: '«اختيار URBEX»' },
      { fr: 'La 3D et la réalité augmentée', ar: 'العرض ثلاثي الأبعاد والواقع المعزّز' },
    ],
  },

  appel: {
    titre: {
      fr: 'Vous avez un restaurant ? On peut faire la même chose pour vous',
      ar: 'لديك مطعم؟ يمكننا أن نصنع لك الشيء نفسه',
    },
    texte: {
      fr: 'Parlez-nous de votre carte et de la façon dont vos clients commandent aujourd’hui.',
      ar: 'حدّثنا عن قائمتك وعن الطريقة التي يطلب بها زبائنك اليوم.',
    },
    bouton: { fr: 'En parler sur WhatsApp', ar: 'تحدّث معنا على واتساب' },
    message: {
      fr: 'Bonjour MADDEV, j’ai vu l’étude de cas URBEX. J’ai un restaurant et je voudrais en parler.',
      ar: 'مرحبًا MADDEV، اطّلعت على دراسة حالة URBEX. لديّ مطعم وأودّ الحديث في الأمر.',
    },
  },

  /** Carte de l'accueil et lien depuis le service Menu QR. */
  carte: {
    eyebrow: { fr: 'Étude de cas', ar: 'دراسة حالة' },
    texte: {
      fr: 'Un menu en ligne pour un restaurant de Bordj Bou Arréridj : le client choisit seul, la commande arrive complète par WhatsApp.',
      ar: 'قائمة على الإنترنت لمطعم في برج بوعريريج: يختار الزبون بنفسه، ويصل الطلب كاملًا عبر واتساب.',
    },
    lien: { fr: 'Lire l’étude de cas', ar: 'اقرأ دراسة الحالة' },
    exempleService: { fr: 'Exemple : URBEX', ar: 'مثال: URBEX' },
  },
} satisfies Record<string, unknown>;

const NBSP = ' ';

/** Typographie française : espace insécable devant ? : ; ! » et après «. */
function typoFr(texte: string): string {
  return texte.replace(/ ([?:;!»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
}

/** Applique typoFr à toutes les chaînes rangées sous une clé `fr`. */
function appliquer<T>(valeur: T, enFrancais = false): T {
  if (typeof valeur === 'string') return (enFrancais ? typoFr(valeur) : valeur) as T;
  if (Array.isArray(valeur)) return valeur.map((v) => appliquer(v, enFrancais)) as T;
  if (valeur && typeof valeur === 'object') {
    return Object.fromEntries(
      Object.entries(valeur).map(([k, v]) => [k, appliquer(v, enFrancais || k === 'fr')]),
    ) as T;
  }
  return valeur;
}

export const urbex = appliquer(brut);

export type CleCapture = keyof typeof capturesUrbex;
export type TexteBilingue = Bilingual;
