'use client';

import { usePathname } from 'next/navigation';

import { useActiveService } from '@/components/services/useActiveService';
import { primaryServices, secondaryServices } from '@/content/services';
import { whatsappLink } from '@/content/site';
import type { Locale } from '@/i18n/config';

/**
 * Lien WhatsApp contextuel, partagé par le bouton flottant (à partir de sm)
 * et le bouton carré de la barre fixe du bas (téléphone).
 *
 * - Masqué sur /contact et /quiz : ces pages ont déjà leur propre bouton.
 * - Sur /services, le message cite le service en cours de lecture ;
 *   ailleurs, c'est le message de base.
 */
const SERVICES = [...primaryServices, ...secondaryServices];
const SLUGS = SERVICES.map((s) => s.slug);

export const LIBELLE_WHATSAPP: Record<Locale, string> = {
  ar: 'راسلنا على واتساب',
  fr: 'Nous écrire sur WhatsApp',
};

export function useLienWhatsApp(locale: Locale): { masque: boolean; href: string } {
  const pathname = usePathname() ?? '';
  const masque = /\/(contact|quiz)\/?$/.test(pathname);
  const surServices = /\/services\/?$/.test(pathname);
  // Hors de /services, aucune section à observer. Le chemin sert de clé :
  // l'observateur se rebranche sur les blocs de la page qui vient d'arriver.
  const actif = useActiveService(surServices ? SLUGS : [], pathname);
  const service = surServices ? SERVICES.find((s) => s.slug === actif) : undefined;
  return { masque, href: whatsappLink(locale, service?.name[locale]) };
}

/** L'icône WhatsApp des deux boutons. */
export function IconeWhatsApp({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3.5 20.5l1.4-4.1A8.5 8.5 0 1 1 8 19.4z" />
      <path d="M9 8.6c.2 2.6 2.7 5.1 5.4 5.4l1-1.4-1.9-1-1 .7a4.2 4.2 0 0 1-1.8-1.8l.7-1-1-1.9z" />
    </svg>
  );
}
