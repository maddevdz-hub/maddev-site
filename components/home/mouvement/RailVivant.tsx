'use client';

import { useEffect } from 'react';

import { aLEntree, mouvementReduit, pointeurPrecis, sousLaLigne } from './outils';

/**
 * Rail « Nos travaux » vivant :
 * - les cartes entrent en cascade (80 ms d'écart) ;
 * - sur ordinateur, un halo corail suit la souris dans la carte (--sx, --sy),
 *   la carte se soulève et son visuel s'agrandit (CSS) ;
 * - une capture plus haute que sa fenêtre défile doucement au survol :
 *   on mesure ici la hauteur cachée (--defile).
 * Mouvement réduit : rien de tout cela.
 */
export function RailVivant({ section }: { section: string }) {
  useEffect(() => {
    const racine = document.querySelector<HTMLElement>(section);
    if (!racine || mouvementReduit()) return;
    const cartes = Array.from(racine.querySelectorAll<HTMLElement>('[data-carte]'));
    cartes.forEach((c, i) => c.style.setProperty('--rang', String(i)));

    const arrets: (() => void)[] = [];
    const piste = racine.querySelector('ul');
    if (piste && document.visibilityState === 'visible' && sousLaLigne(piste)) {
      racine.setAttribute('data-cascade', 'arme');
      arrets.push(aLEntree(piste, () => racine.setAttribute('data-cascade', 'entre'), 0.2));
    }

    if (pointeurPrecis()) {
      for (const carte of cartes) {
        const bouger = (ev: PointerEvent) => {
          const r = carte.getBoundingClientRect();
          carte.style.setProperty('--sx', `${ev.clientX - r.left}px`);
          carte.style.setProperty('--sy', `${ev.clientY - r.top}px`);
        };
        const entrer = () => {
          const fenetre = carte.querySelector<HTMLElement>('.carte-visuel');
          if (!fenetre) return;
          const bas = fenetre.getBoundingClientRect().bottom;
          for (const ecran of Array.from(carte.querySelectorAll<HTMLElement>('.carte-ecran'))) {
            // Hauteur de la capture cachée sous le bord de la fenêtre.
            const cache = Math.round(ecran.getBoundingClientRect().bottom - bas);
            ecran.style.setProperty('--defile', `${cache > 8 ? cache : 0}px`);
          }
        };
        carte.addEventListener('pointermove', bouger, { passive: true });
        carte.addEventListener('pointerenter', entrer);
        arrets.push(() => {
          carte.removeEventListener('pointermove', bouger);
          carte.removeEventListener('pointerenter', entrer);
        });
      }
    }
    return () => arrets.forEach((a) => a());
  }, [section]);
  return null;
}
