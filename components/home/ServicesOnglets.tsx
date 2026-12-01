'use client';

import Link from 'next/link';
import { useId, useRef, useState, type KeyboardEvent } from 'react';

import { ServiceIconGlyph } from '@/components/ui/ServiceIcon';
import type { ServiceGlyphName, ServiceGroup } from '@/content/services';
import type { Locale } from '@/i18n/config';

/**
 * Services de l'accueil sur téléphone (sous 640 px) : trois onglets — un par
 * groupe — et, dessous, des lignes compactes numérotées qui mènent chacune à
 * son bloc de /services. Remplace les huit cartes empilées.
 *
 * Onglets accessibles : role tablist/tab/tabpanel, flèches du clavier dans
 * le sens de lecture (en arabe, ← passe à l'onglet suivant), Début / Fin.
 */
export type LigneService = {
  slug: string;
  href: string;
  glyph: ServiceGlyphName;
  titre: string;
  phrase: string;
  etiquettes: string[];
};

export function ServicesOnglets({
  locale,
  groupes,
}: {
  locale: Locale;
  groupes: { id: ServiceGroup; onglet: string; lignes: LigneService[] }[];
}) {
  const [actif, setActif] = useState(0);
  const base = useId();
  const onglets = useRef<(HTMLButtonElement | null)[]>([]);

  function aller(i: number) {
    const n = (i + groupes.length) % groupes.length;
    setActif(n);
    onglets.current[n]?.focus();
  }

  function surTouche(e: KeyboardEvent) {
    const rtl = locale === 'ar';
    if (e.key === 'ArrowRight') aller(actif + (rtl ? -1 : 1));
    else if (e.key === 'ArrowLeft') aller(actif + (rtl ? 1 : -1));
    else if (e.key === 'Home') aller(0);
    else if (e.key === 'End') aller(groupes.length - 1);
    else return;
    e.preventDefault();
  }

  const groupe = groupes[actif];

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-orientation="horizontal" onKeyDown={surTouche} className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-ink p-1">
        {groupes.map((g, i) => (
          <button
            key={g.id}
            ref={(el) => {
              onglets.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-onglet-${g.id}`}
            aria-selected={i === actif}
            aria-controls={`${base}-panneau`}
            tabIndex={i === actif ? 0 : -1}
            onClick={() => setActif(i)}
            className={[
              'min-h-12 rounded-xl px-1.5 text-[14px] font-semibold leading-tight transition-colors duration-200',
              i === actif ? 'bg-brand text-[#1a0c0c]' : 'text-txt2 hover:text-txt',
            ].join(' ')}
          >
            {g.onglet}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${base}-panneau`} aria-labelledby={`${base}-onglet-${groupe.id}`}>
        <ol className="flex flex-col">
          {groupe.lignes.map((l, i) => (
            <li key={l.slug} className="border-b border-line last:border-b-0">
              <Link href={l.href} className="group flex items-start gap-3.5 py-4">
                <span aria-hidden="true" className="numerals w-6 shrink-0 pt-3 text-[13px] font-semibold text-coral2">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white/[.03] text-coral2">
                  <ServiceIconGlyph name={l.glyph} className="h-5 w-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-[17px] font-bold leading-snug text-txt">{l.titre}</span>
                  <span className="text-base leading-relaxed text-txt2">{l.phrase}</span>
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {l.etiquettes.map((e) => (
                      <span key={e} className="rounded-full border border-line bg-white/[.03] px-2.5 py-1 text-[12.5px] font-medium text-txt2">
                        {e}
                      </span>
                    ))}
                  </span>
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-3 h-5 w-5 shrink-0 text-coral2 rtl:-scale-x-100">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
