/**
 * Textes propres à la version téléphone de l'accueil (sous 640 px).
 *
 * - Les onglets des trois groupes de services (intitulés arabes donnés par
 *   le propriétaire le 1er décembre 2026 ; intitulés français proposés).
 * - Deux ou trois étiquettes par service, en langage client : chacune
 *   reprend un fait déjà écrit dans content/services.ts (accroche ou
 *   points), aucune n'ajoute de promesse ni de nom de technologie.
 */
import type { ServiceGroup } from '@/content/services';
import type { Locale } from '@/i18n/config';

type Texte = Record<Locale, string>;

export const ongletsServices: Record<ServiceGroup, Texte> = {
  vendre: { ar: 'لتبيع', fr: 'Pour vendre' },
  organiser: { ar: 'لتنظيم عملك', fr: 'Pour vous organiser' },
  trouver: { ar: 'ليجدك الناس', fr: 'Pour être trouvé' },
};

export const etiquettesServices: Record<string, Record<Locale, string[]>> = {
  'page-produit': {
    ar: ['من إعلان', 'توصيل حسب الولاية', 'طلب دون مراسلة'],
    fr: ['Depuis une publicité', 'Livraison selon la wilaya', 'Commande sans message'],
  },
  'boutique-en-ligne': {
    ar: ['دفع عند الاستلام', 'طلبات تؤكَّد بالهاتف', 'متابعة المرتجعات'],
    fr: ['Paiement à la livraison', 'Commandes confirmées', 'Retours suivis'],
  },
  'menu-qr': {
    ar: ['على الطاولة أو للأخذ', 'الطلب عبر واتساب', 'أسعار تُعدَّل من هاتفك'],
    fr: ['À table ou à emporter', 'Commande sur WhatsApp', 'Prix modifiés du téléphone'],
  },
  'prise-de-rendez-vous': {
    ar: ['حجز في أي وقت', 'تذكير عبر واتساب', 'إلغاء دون مكالمة'],
    fr: ['Réservation à toute heure', 'Rappel WhatsApp', 'Annulation sans appel'],
  },
  application: {
    ar: ['أداة على مقاسك', 'حسابات للفريق', 'أندرويد وآيفون'],
    fr: ['Un outil à votre mesure', 'Accès par équipe', 'Android et iPhone'],
  },
  inscriptions: {
    ar: ['تسجيل عبر الإنترنت', 'قائمة حسب الفوج', 'تذكير قبل الحصّة'],
    fr: ['Inscription en ligne', 'Liste par groupe', 'Rappel avant la séance'],
  },
  'site-vitrine': {
    ar: ['الظهور في غوغل', 'بطاقة غوغل', 'واتساب بلمسة'],
    fr: ['Trouvé sur Google', 'Fiche Google', 'WhatsApp en un geste'],
  },
  'logo-identite': {
    ar: ['اتجاهان أو ثلاثة', 'ملفات جاهزة', 'لمواقع التواصل'],
    fr: ['Deux ou trois pistes', 'Fichiers prêts', 'Pour les réseaux sociaux'],
  },
};
