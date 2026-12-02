/**
 * Bande défilante sous les quatre promesses de l'accueil (TrustBar) : ce que
 * nous faisons — les services —, et non plus avec qui nous travaillons.
 * Liste et ordre donnés par le propriétaire le 2 décembre 2026. Sans
 * préfixe. Chaque élément mène à son bloc de /services (#slug) ; chaque
 * slug existe dans content/services.ts.
 */
import type { Locale } from '@/i18n/config';

export const bandeServices: ({ slug: string } & Record<Locale, string>)[] = [
  { slug: 'site-vitrine', ar: 'مواقع تعريفية', fr: 'Sites vitrines' },
  { slug: 'boutique-en-ligne', ar: 'متاجر إلكترونية', fr: 'Boutiques en ligne' },
  { slug: 'application', ar: 'تطبيقات', fr: 'Applications' },
  { slug: 'menu-qr', ar: 'منيو QR', fr: 'Menus QR' },
  { slug: 'prise-de-rendez-vous', ar: 'حجز المواعيد', fr: 'Prise de rendez-vous' },
  { slug: 'page-produit', ar: 'صفحات المنتجات', fr: 'Pages produit' },
  { slug: 'inscriptions', ar: 'التسجيل أونلاين', fr: 'Inscriptions en ligne' },
  { slug: 'plateforme-annonces', ar: 'مواقع العروض والإعلانات', fr: 'Sites d’annonces' },
  { slug: 'logo-identite', ar: 'شعارات وهوية بصرية', fr: 'Logos et identité visuelle' },
  { slug: 'invitation-mariage', ar: 'دعوات زفاف إلكترونية', fr: 'Invitations de mariage en ligne' },
];
