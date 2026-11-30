/**
 * Bande défilante sous les quatre promesses de l'accueil (TrustBar) :
 * « نصنع لـ / Nous créons pour » puis les activités. Textes validés par le
 * propriétaire le 30 novembre 2026 ; les deux listes n'ont pas la même
 * longueur (« Pizzerias » n'existe qu'en français), c'est voulu.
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
      'مقهى',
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
