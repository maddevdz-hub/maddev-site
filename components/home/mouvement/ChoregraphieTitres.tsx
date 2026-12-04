'use client';

import { useEffect } from 'react';

import { aLEntree, mouvementReduit, sousLaLigne } from './outils';

/**
 * Titres de section de l'accueil : le repère apparaît, le trait se dessine,
 * puis le titre monte (CSS, globals.css : [data-titre]). Même schéma pour
 * chaque section. Une section déjà à l'écran au chargement n'est jamais
 * cachée. Mouvement réduit : rien n'est armé.
 */
export function ChoregraphieTitres({ racine }: { racine: string }) {
  useEffect(() => {
    if (mouvementReduit() || document.visibilityState !== 'visible') return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>(`${racine} > section:not(:first-of-type)`)).filter(
      (s) => s.querySelector('.eyebrow-label') && s.querySelector('h2:not(.sr-only)'),
    );
    const arrets = sections
      .filter((s) => sousLaLigne(s.querySelector('.eyebrow-label')!))
      .map((s) => {
        s.setAttribute('data-titre', 'arme');
        return aLEntree(s.querySelector('.eyebrow-label')!, () => s.setAttribute('data-titre', 'entre'), 0.5);
      });
    return () => arrets.forEach((a) => a());
  }, [racine]);
  return null;
}
