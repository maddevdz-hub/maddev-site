'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Défilement du rail « Nos travaux » : natif (overflow + scroll-snap), sans
 * bibliothèque de carrousel. Ce composant n'ajoute que les deux flèches et
 * les points de pagination sur ordinateur, et le fondu du bord de fin.
 *
 * RTL : « suivant » va dans le sens de lecture. En arabe, le contenu défile
 * vers la gauche (scrollLeft négatif dans Chrome et Firefox) : le signe du
 * déplacement suit donc la direction du document.
 */
export function RailDefilant({
  entete,
  children,
  nombre,
  libelles,
}: {
  /** En-tête de la section : à gauche des flèches (au début de la ligne). */
  entete: ReactNode;
  children: ReactNode;
  nombre: number;
  libelles: { precedent: string; suivant: string; aller: string };
}) {
  const piste = useRef<HTMLUListElement>(null);
  const [actif, setActif] = useState(0);
  const [debut, setDebut] = useState(true);
  const [fin, setFin] = useState(false);

  const pas = useCallback(() => {
    const el = piste.current;
    const carte = el?.querySelector<HTMLElement>('[data-carte]');
    if (!el || !carte) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return carte.offsetWidth + gap;
  }, []);

  const mesurer = useCallback(() => {
    const el = piste.current;
    if (!el) return;
    const position = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    const p = pas();
    setActif(p ? Math.min(nombre - 1, Math.round(position / p)) : 0);
    setDebut(position < 4);
    setFin(position > max - 4);
  }, [nombre, pas]);

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    mesurer();
    el.addEventListener('scroll', mesurer, { passive: true });
    window.addEventListener('resize', mesurer);
    return () => {
      el.removeEventListener('scroll', mesurer);
      window.removeEventListener('resize', mesurer);
    };
  }, [mesurer]);

  const sens = () => (piste.current && getComputedStyle(piste.current).direction === 'rtl' ? -1 : 1);
  const aller = (i: number) => piste.current?.scrollTo({ left: sens() * i * pas(), behavior: 'smooth' });
  const decaler = (d: 1 | -1) => piste.current?.scrollBy({ left: sens() * d * pas(), behavior: 'smooth' });

  const fleche = (d: 1 | -1, desactive: boolean) => (
    <button
      type="button"
      onClick={() => decaler(d)}
      disabled={desactive}
      aria-label={d === 1 ? libelles.suivant : libelles.precedent}
      className={[
        'grid h-[52px] w-[52px] place-items-center rounded-full transition-[opacity,transform,border-color] duration-200 disabled:cursor-default disabled:opacity-35',
        d === 1
          ? 'bg-brand text-[#1a0c0c] shadow-glow-sm enabled:hover:-translate-y-0.5'
          : 'border border-line2 bg-white/[.04] text-txt enabled:hover:border-coral/45',
      ].join(' ')}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={['h-5 w-5', d === 1 ? 'rtl:-scale-x-100' : '-scale-x-100 rtl:scale-x-100'].join(' ')}
      >
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );

  // Sous md, padding de fin calculé pour que la dernière carte puisse venir
  // s'aligner au début comme les autres (cartes à 82vw, puis 400 px dès sm).
  const marges =
    'px-5 scroll-px-5 max-sm:pe-[calc(18vw-1.25rem)] sm:px-8 sm:scroll-px-8 sm:max-md:pe-[calc(100vw-400px-2rem)] lg:px-[max(2rem,calc((100%-1180px)/2+2rem))] lg:scroll-px-[max(2rem,calc((100%-1180px)/2+2rem))]';

  return (
    <div className="flex flex-col gap-10">
      <div className="mx-auto flex w-full max-w-content items-end justify-between gap-8 px-5 sm:px-8">
        {entete}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {fleche(-1, debut)}
          {fleche(1, fin)}
        </div>
      </div>

      <div className="relative">
        <ul
          ref={piste}
          className={`flex snap-x snap-mandatory gap-3 overflow-x-auto sm:gap-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${marges}`}
        >
          {children}
        </ul>
        {/* Fondu du bord de fin : il dit qu'il reste des cartes. */}
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute inset-y-0 end-0 w-16 from-ink2 to-transparent transition-opacity duration-300 sm:w-24',
            'bg-gradient-to-l rtl:bg-gradient-to-r',
            fin ? 'opacity-0' : 'opacity-100',
          ].join(' ')}
        />
      </div>

      {/* Ordinateur : les points. Sur téléphone, le doigt suffit. */}
      <div className="mx-auto hidden w-full max-w-content items-center gap-2 px-8 lg:flex" role="group" aria-label={libelles.aller}>
        {Array.from({ length: nombre }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => aller(i)}
            aria-label={`${libelles.aller} ${i + 1}`}
            aria-current={i === actif ? 'true' : undefined}
            className="grid h-11 w-6 place-items-center"
          >
            <span
              className={[
                'block h-2 rounded-full transition-all duration-300',
                i === actif ? 'w-6 bg-coral' : 'w-2 bg-white/25',
              ].join(' ')}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
