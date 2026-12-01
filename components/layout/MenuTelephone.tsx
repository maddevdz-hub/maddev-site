'use client';

import Link from 'next/link';
import { useEffect, useRef, type RefObject } from 'react';

import { Logo } from '@/components/brand/Logo';
import { site } from '@/content/site';
import type { Locale } from '@/i18n/config';
import { LangToggle } from './LangToggle';

/**
 * Menu plein écran du téléphone (sous 640 px). De 640 à 1023 px, l'en-tête
 * garde son menu déroulant ; à partir de 1024 px, la navigation est en ligne.
 *
 * Liens grands et numérotés, puis la langue, puis WhatsApp et l'e-mail en
 * clair. Fenêtre modale : le focus va sur « Fermer » à l'ouverture, reste
 * dans le menu (Tab / Maj+Tab), et revient au bouton « Menu » à la
 * fermeture. Échap et le blocage du défilement sont gérés par l'en-tête.
 */
const T = {
  langue: { ar: 'اللغة', fr: 'Langue' },
  whatsapp: { ar: 'واتساب', fr: 'WhatsApp' },
  email: { ar: 'البريد الإلكتروني', fr: 'E-mail' },
};

export function MenuTelephone({
  locale,
  ouvert,
  fermer,
  declencheur,
  liens,
  libelles,
  whatsappHref,
}: {
  locale: Locale;
  ouvert: boolean;
  fermer: () => void;
  /** Le bouton « Menu », qui reprend le focus à la fermeture. */
  declencheur: RefObject<HTMLButtonElement>;
  liens: { href: string; label: string; actif: boolean }[];
  libelles: { menu: string; fermer: string; langue: string };
  whatsappHref: string;
}) {
  const panneau = useRef<HTMLDivElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const etaitOuvert = useRef(false);

  // Focus : sur « Fermer » à l'ouverture, retour au bouton « Menu » à la fermeture.
  useEffect(() => {
    if (ouvert) {
      boutonFermer.current?.focus();
    } else if (etaitOuvert.current) {
      declencheur.current?.focus();
    }
    etaitOuvert.current = ouvert;
  }, [ouvert, declencheur]);

  // Le focus reste dans le menu tant qu'il est ouvert.
  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panneau.current) return;
      const focusables = Array.from(
        panneau.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault();
        dernier.focus();
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault();
        premier.focus();
      }
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [ouvert]);

  return (
    <div
      ref={panneau}
      id="menu-telephone"
      role="dialog"
      aria-modal="true"
      aria-label={libelles.menu}
      hidden={!ouvert}
      // `flex` l'emporterait sur l'attribut hidden : l'affichage suit l'état.
      className={['menu-tel fixed inset-0 z-[60] flex-col overflow-y-auto bg-ink sm:hidden', ouvert ? 'flex' : 'hidden'].join(' ')}
    >
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-line px-5">
        <Logo locale={locale} />
        <button
          ref={boutonFermer}
          type="button"
          onClick={fermer}
          aria-label={libelles.fermer}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white/[.04] text-txt transition-colors hover:border-coral/40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="h-5 w-5">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <nav aria-label={libelles.menu} className="px-5 pt-4">
        <ol>
          {liens.map((lien, i) => (
            <li key={lien.href} className="menu-tel-lien border-b border-line" style={{ animationDelay: `${40 + i * 35}ms` }}>
              <Link
                href={lien.href}
                onClick={fermer}
                aria-current={lien.actif ? 'page' : undefined}
                className="flex min-h-[64px] items-center gap-4 py-2"
              >
                <span aria-hidden="true" className="numerals w-7 shrink-0 text-[13px] font-semibold text-coral2">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={['text-[28px] font-bold leading-tight tracking-tight', lien.actif ? 'text-txt' : 'text-txt/80'].join(' ')}>
                  {lien.label}
                </span>
                {lien.actif ? <span aria-hidden="true" className="ms-auto h-2 w-2 rounded-full bg-coral" /> : null}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-auto flex flex-col gap-6 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
        <div className="flex flex-col gap-2.5">
          <p className="eyebrow-label text-txt2">{T.langue[locale]}</p>
          <LangToggle locale={locale} label={libelles.langue} large />
        </div>
        <dl className="grid grid-cols-1 gap-1 border-t border-line pt-5">
          <div className="flex min-h-[48px] items-center justify-between gap-4">
            <dt className="text-[15px] text-txt2">{T.whatsapp[locale]}</dt>
            <dd>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" dir="ltr" className="numerals inline-flex min-h-[48px] items-center text-base font-semibold text-txt">
                {site.phoneDisplay}
              </a>
            </dd>
          </div>
          <div className="flex min-h-[48px] items-center justify-between gap-4">
            <dt className="text-[15px] text-txt2">{T.email[locale]}</dt>
            <dd>
              <a href={`mailto:${site.email}`} dir="ltr" className="inline-flex min-h-[48px] items-center text-base font-semibold text-txt">
                {site.email}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
