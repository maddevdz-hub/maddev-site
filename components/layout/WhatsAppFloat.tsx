'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useActiveService } from '@/components/services/useActiveService';
import { primaryServices, secondaryServices } from '@/content/services';
import { whatsappLink } from '@/content/site';
import type { Locale } from '@/i18n/config';

/**
 * Bouton WhatsApp flottant, coin bas de fin de ligne (à droite en français,
 * à gauche en arabe).
 *
 * N'apparaît qu'après 400 px de défilement, et jamais en double d'un autre
 * bouton : masqué sur /contact et /quiz (ils ont le leur), et tant que
 * l'appel à l'action final ([data-cta-final]) ou le pied de page est à
 * l'écran. Sur téléphone, il se pose au-dessus de la barre fixe « Demander
 * un devis ». Les démos (/demo/*) vivent hors de ce layout : il n'y est pas.
 *
 * Message pré-rempli : sur /services, le nom du service en cours de lecture ;
 * ailleurs, le message de base.
 */
const SERVICES = [...primaryServices, ...secondaryServices];
const SLUGS = SERVICES.map((s) => s.slug);
const LIBELLE = { ar: 'راسلنا على واتساب', fr: 'Nous écrire sur WhatsApp' };

export function WhatsAppFloat({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? '';
  const masqueIci = /\/(contact|quiz)\/?$/.test(pathname);
  const surServices = /\/services\/?$/.test(pathname);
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

  if (masqueIci) return null;
  const visible = defile && !recouvre;

  return surServices ? (
    // Remonté à chaque page : l'observateur des services se branche sur les blocs présents.
    <BoutonServices key={pathname} locale={locale} visible={visible} />
  ) : (
    <Bouton href={whatsappLink(locale)} locale={locale} visible={visible} />
  );
}

function BoutonServices({ locale, visible }: { locale: Locale; visible: boolean }) {
  const actif = useActiveService(SLUGS);
  const service = SERVICES.find((s) => s.slug === actif);
  return <Bouton href={whatsappLink(locale, service?.name[locale])} locale={locale} visible={visible} />;
}

function Bouton({ href, locale, visible }: { href: string; locale: Locale; visible: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={LIBELLE[locale]}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      className={[
        'fixed end-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-brand text-[#1a0c0c] shadow-glow-sm transition-[opacity,transform] duration-300',
        // Téléphone : au-dessus de la barre fixe « Demander un devis ».
        'bottom-[calc(80px+env(safe-area-inset-bottom))] sm:bottom-[calc(16px+env(safe-area-inset-bottom))]',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      ].join(' ')}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
        <path d="M3.5 20.5l1.4-4.1A8.5 8.5 0 1 1 8 19.4z" />
        <path d="M9 8.6c.2 2.6 2.7 5.1 5.4 5.4l1-1.4-1.9-1-1 .7a4.2 4.2 0 0 1-1.8-1.8l.7-1-1-1.9z" />
      </svg>
    </a>
  );
}
