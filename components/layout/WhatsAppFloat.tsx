'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { IconeWhatsApp, LIBELLE_WHATSAPP, useLienWhatsApp } from '@/components/layout/useLienWhatsApp';
import type { Locale } from '@/i18n/config';

/**
 * Bouton WhatsApp flottant, coin bas de fin de ligne (à droite en français,
 * à gauche en arabe). À partir de sm seulement : sur téléphone, le bouton
 * WhatsApp est dans la barre fixe du bas, à côté de « Demander un devis »
 * (Header.tsx), pour ne rien recouvrir.
 *
 * N'apparaît qu'après 400 px de défilement, et jamais en double d'un autre
 * bouton : masqué sur /contact et /quiz (ils ont le leur), et tant que
 * l'appel à l'action final ([data-cta-final]) ou le pied de page est à
 * l'écran. Les démos (/demo/*) vivent hors de ce layout : il n'y est pas.
 *
 * Message pré-rempli : voir useLienWhatsApp (service en cours sur /services).
 */
export function WhatsAppFloat({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? '';
  const { masque, href } = useLienWhatsApp(locale);
  const [defile, setDefile] = useState(false);
  const [recouvre, setRecouvre] = useState(false);

  useEffect(() => {
    const mesurer = () => setDefile(window.scrollY > 400);
    mesurer();
    window.addEventListener('scroll', mesurer, { passive: true });
    return () => window.removeEventListener('scroll', mesurer);
  }, [pathname]);

  // Appel à l'action final ou pied de page visible : on s'efface.
  useEffect(() => {
    const cibles = Array.from(document.querySelectorAll('[data-cta-final], footer'));
    if (!cibles.length) return;
    const visibles = new Set<Element>();
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visibles.add(e.target);
        else visibles.delete(e.target);
      }
      setRecouvre(visibles.size > 0);
    });
    cibles.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, [pathname]);

  if (masque) return null;
  const visible = defile && !recouvre;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LIBELLE_WHATSAPP[locale]}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      className={[
        'fixed bottom-[calc(16px+env(safe-area-inset-bottom))] end-4 z-40 hidden h-14 w-14 place-items-center rounded-full bg-brand text-[#1a0c0c] shadow-glow-sm transition-[opacity,transform] duration-300 sm:grid',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      ].join(' ')}
    >
      <IconeWhatsApp />
    </a>
  );
}
