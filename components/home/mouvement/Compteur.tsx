'use client';

import { useEffect, useRef } from 'react';

import { aLEntree, mouvementReduit } from './outils';

/**
 * Un nombre qui compte de 0 à sa valeur, une fois, à son entrée à l'écran.
 * Le serveur rend la valeur finale (sans JavaScript ou en mouvement réduit,
 * c'est elle qu'on lit). Largeur réservée en chiffres tabulaires : le texte
 * voisin ne bouge pas pendant le comptage (aucun décalage de mise en page).
 */
export function Compteur({ cible, duree = 900 }: { cible: number; duree?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || mouvementReduit()) return;
    let image = 0;
    const arret = aLEntree(el, () => {
      const debut = performance.now();
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / duree);
        const lisse = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(cible * lisse));
        if (p < 1) image = requestAnimationFrame(pas);
      };
      el.textContent = '0';
      image = requestAnimationFrame(pas);
    }, 0.6);
    return () => {
      arret();
      if (image) cancelAnimationFrame(image);
    };
  }, [cible, duree]);

  return (
    <span ref={ref} className="inline-block text-end tabular-nums" style={{ minWidth: `${String(cible).length}ch` }}>
      {cible}
    </span>
  );
}
