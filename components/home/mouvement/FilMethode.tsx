'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { mouvementReduit } from './outils';

/**
 * « Notre méthode » : le fil qui relie les étapes se dessine au fil du
 * défilement (--fil, de 0 à 1), et chaque étape s'allume quand le fil
 * l'atteint (data-allumee). Calcul à chaque image de défilement seulement.
 * Mouvement réduit : le fil est entier, rien ne s'anime.
 */
export function FilMethode({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = ref.current;
    if (!ol || mouvementReduit()) return;
    ol.setAttribute('data-fil', '');
    let image = 0;
    const calculer = () => {
      image = 0;
      const r = ol.getBoundingClientRect();
      // Le fil avance quand le haut de la liste passe aux deux tiers de l'écran.
      const progres = Math.max(0, Math.min(1, (window.innerHeight * 0.66 - r.top) / r.height));
      ol.style.setProperty('--fil', progres.toFixed(3));
      const atteint = r.top + progres * r.height;
      for (const li of Array.from(ol.querySelectorAll<HTMLElement>(':scope > li'))) {
        const pastille = li.querySelector('.etape-pastille');
        if (!pastille) continue;
        const pr = pastille.getBoundingClientRect();
        if (pr.top + pr.height / 2 <= atteint) li.setAttribute('data-allumee', '');
        else li.removeAttribute('data-allumee');
      }
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(calculer);
    };
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    calculer();
    return () => {
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
      if (image) cancelAnimationFrame(image);
    };
  }, []);

  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}
