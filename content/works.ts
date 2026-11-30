import type { Bilingual } from '@/content/services';
import { projects } from '@/content/projects';

/**
 * « Nos travaux » — le rail de l'accueil.
 *
 * Quatre cartes, dans cet ordre, chacune dite pour ce qu'elle est :
 *   - le showroom : réalisation, site en ligne d'un vrai client ;
 *   - URBEX : exemple réel (CONTEXTE.md §5) — jamais « client » ni
 *     « réalisation » ;
 *   - Nadâ et El Yasmine : démonstrations, projets fictifs.
 * Textes validés par le propriétaire (novembre 2026), copiés tels quels.
 */

export type StatutTravail = 'realisation' | 'exemple' | 'demo';

export type VisuelTravail =
  | { type: 'navigateur'; src: string; width: number; height: number }
  | { type: 'telephone'; src: string; width: number; height: number; halo?: boolean }
  | {
      type: 'deux-telephones';
      devant: { src: string; width: number; height: number };
      derriere: { src: string; width: number; height: number };
    };

export type Travail = {
  id: string;
  statut: StatutTravail;
  libelleStatut: Bilingual;
  titre: Bilingual;
  phrase: Bilingual;
  lien: { libelle: Bilingual; href: string; externe: boolean };
  visuel: VisuelTravail;
};

export const travauxEnTete = {
  surtitre: { ar: 'أعمالنا', fr: 'Nos travaux' },
  titre: { ar: 'مواقع تعمل، ', fr: 'Des sites qui tournent, ' },
  titreAccent: { ar: 'لا صور تُعرض', fr: 'pas des images' },
  chapeau: {
    ar: 'إنجاز حقيقي، ومثال لمطعم في برج بوعريريج، ونماذج تجرّبها بنفسك من هاتفك.',
    fr: 'Une réalisation en ligne, un exemple réel pour un restaurant de Bordj Bou Arréridj, et des démos à essayer vous-même sur votre téléphone.',
  },
  precedent: { ar: 'السابق', fr: 'Précédent' },
  suivant: { ar: 'التالي', fr: 'Suivant' },
  aller: { ar: 'العمل', fr: 'Travail' },
  scanner: { ar: 'امسح وجرّبه على هاتفك', fr: 'Scannez pour l’essayer sur votre téléphone' },
} satisfies Record<string, Bilingual>;

const showroom = projects.find((p) => p.slug === 'showroom-meubles-bba');
if (!showroom?.demoUrl) {
  throw new Error('content/works.ts : le showroom (projects.ts) doit avoir un demoUrl.');
}

const DEMO = { ar: 'نموذج تجريبي', fr: 'Démo' };

export const travaux: Travail[] = [
  {
    id: 'showroom',
    statut: 'realisation',
    libelleStatut: { ar: 'إنجاز · موقع منشور', fr: 'Réalisation · site en ligne' },
    titre: showroom.title,
    phrase: {
      ar: 'المجموعة كاملة على الإنترنت، وعلى كل قطعة زر واتساب ينقل المرجع.',
      fr: 'Toute la collection en ligne, et sur chaque meuble un bouton WhatsApp qui transmet la référence.',
    },
    lien: { libelle: { ar: 'زيارة الموقع', fr: 'Voir le site' }, href: showroom.demoUrl, externe: true },
    visuel: { type: 'navigateur', src: '/services/realisation-showroom-accueil.jpg', width: 2560, height: 1600 },
  },
  {
    id: 'urbex',
    statut: 'exemple',
    libelleStatut: { ar: 'مثال حقيقي', fr: 'Exemple réel' },
    titre: { ar: 'URBEX — بيتزيريا', fr: 'URBEX — pizzeria' },
    phrase: {
      ar: 'منيو يطلب منه الزبون بنفسه، والطلب يصل كاملًا على واتساب.',
      fr: 'Une carte où le client commande seul, et la commande arrive complète sur WhatsApp.',
    },
    lien: { libelle: { ar: 'جرّب المثال', fr: 'Essayer l’exemple' }, href: 'https://carte-bba-p7.vercel.app', externe: true },
    visuel: { type: 'telephone', src: '/services/capture-urbex.webp', width: 780, height: 1688, halo: true },
  },
  {
    id: 'nada',
    statut: 'demo',
    libelleStatut: DEMO,
    titre: { ar: 'Nadâ — متجر وتطبيق للتاجر', fr: 'Nadâ — boutique et appli marchand' },
    phrase: {
      ar: 'دفع عند الاستلام في 69 ولاية، ولوحة يتابع منها التاجر كل طلب.',
      fr: 'Paiement à la livraison dans les 69 wilayas, et un tableau de bord pour suivre chaque commande.',
    },
    lien: { libelle: { ar: 'جرّب النموذج', fr: 'Essayer la démo' }, href: '/demo/boutique', externe: false },
    visuel: {
      type: 'deux-telephones',
      devant: { src: '/services/capture-nada-accueil.png', width: 828, height: 1720 },
      derriere: { src: '/services/capture-nada-registre.png', width: 828, height: 1720 },
    },
  },
  {
    id: 'el-yasmine',
    statut: 'demo',
    libelleStatut: DEMO,
    titre: { ar: 'El Yasmine — حجز المواعيد', fr: 'El Yasmine — prise de rendez-vous' },
    phrase: {
      ar: 'يحجز الزبون موعده من الموقع، ويصله التأكيد على واتساب.',
      fr: 'Le patient réserve en ligne et reçoit la confirmation sur WhatsApp.',
    },
    lien: { libelle: { ar: 'جرّب النموذج', fr: 'Essayer la démo' }, href: '/demo/rendezvous', externe: false },
    visuel: { type: 'navigateur', src: '/services/capture-el-yasmine.png', width: 2080, height: 1280 },
  },
];
