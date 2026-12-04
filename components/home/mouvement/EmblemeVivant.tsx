'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { mouvementReduit, pointeurPrecis } from './outils';

/**
 * Le cercle DD du hero, vivant : sur ordinateur il suit légèrement la souris
 * (8 px au plus), et partout un léger parallaxe au défilement. Les anneaux
 * et le halo (CSS) se mettent en pause hors écran (data-pause).
 * Mouvement réduit : rien ne bouge.
 */
const SUIVI_MAX = 8;
const PARALLAXE = 0.06;
const PARALLAXE_MAX = 24;

export function EmblemeVivant({ children, className }: { children: ReactNode; className?: string }) {
  const cadre = useRef<HTMLDivElement>(null);
  const embleme = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = cadre.current;
    const el = embleme.current;
    if (!zone || !el) return;

    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) zone.removeAttribute('data-pause');
      else zone.setAttribute('data-pause', '');
    });
    obs.observe(zone);
    if (mouvementReduit()) return () => obs.disconnect();

    let suiviX = 0;
    let suiviY = 0;
    let image = 0;
    const appliquer = () => {
      image = 0;
      const r = zone.getBoundingClientRect();
      const ecart = r.top + r.height / 2 - window.innerHeight / 2;
      const p = Math.max(-PARALLAXE_MAX, Math.min(PARALLAXE_MAX, -ecart * PARALLAXE));
      el.style.transform = `translate3d(${suiviX.toFixed(2)}px, ${(suiviY + p).toFixed(2)}px, 0)`;
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(appliquer);
    };
    const surPointeur = (ev: PointerEvent) => {
      const r = zone.getBoundingClientRect();
      const nx = (ev.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const ny = (ev.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      suiviX = Math.max(-1, Math.min(1, nx)) * SUIVI_MAX;
      suiviY = Math.max(-1, Math.min(1, ny)) * SUIVI_MAX;
      demander();
    };

    const precis = pointeurPrecis();
    if (precis) window.addEventListener('pointermove', surPointeur, { passive: true });
    window.addEventListener('scroll', demander, { passive: true });
    appliquer();
    return () => {
      obs.disconnect();
      if (precis) window.removeEventListener('pointermove', surPointeur);
      window.removeEventListener('scroll', demander);
      if (image) cancelAnimationFrame(image);
    };
  }, []);

  return (
    <div ref={cadre} className={className}>
      <div ref={embleme} className="embleme-vivant relative flex h-full w-full items-center justify-center">
        {children}
      </div>
    </div>
  );
}
