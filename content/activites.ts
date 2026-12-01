/**
 * Bande défilante sous les quatre promesses de l'accueil (TrustBar) :
 * « نصنع لـ / Nous créons pour » puis les activités. Textes validés par le
 * propriétaire (30 novembre et 1er décembre 2026). Les deux listes ont le
 * même nombre d'éléments, dans le même ordre.
 */
import type { Locale } from '@/i18n/config';

export const bandeActivites: {
  prefixe: Record<Locale, string>;
  elements: Record<Locale, string[]>;
} = {
  prefixe: { ar: 'نصنع لـ', fr: 'Nous créons pour' },
  elements: {
    ar: [
      'مطاعم',
      'مقاهٍ',
      'بيتزيريات',
      'متاجر ملابس',
      'عطور ومستحضرات',
      'معارض أثاث',
      'عيادات أسنان',
      'صالونات حلاقة وتجميل',
      'مدارس تكوين',
      'محلات حلويات',
    ],
    fr: [
      'Restaurants',
      'Cafés',
      'Pizzerias',
      'Boutiques de vêtements',
      'Parfumeries',
      'Showrooms de meubles',
      'Cabinets dentaires',
      'Salons de coiffure et d’esthétique',
      'Écoles de formation',
      'Pâtisseries',
    ],
  },
};
