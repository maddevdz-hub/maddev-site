'use client';

import { useEffect } from 'react';

/**
 * Marque `data-debut-ligne` sur chaque élément d'une liste qui ouvre une
 * nouvelle ligne quand la liste passe à la ligne (bande des activités en
 * mouvement réduit). La feuille de style y masque le point séparateur : pas
 * de point orphelin en début de ligne. Le point est masqué par `visibility`,
 * qui ne change pas la mise en page : le calcul ne peut pas osciller.
 */
export function DebutsDeLigne({ selecteur }: { selecteur: string }) {
  useEffect(() => {
    const liste = document.querySelector<HTMLElement>(selecteur);
    if (!liste) return;
    const marquer = () => {
      const items = Array.from(liste.children) as HTMLElement[];
      items.forEach((li, i) => {
        const debut = i > 0 && li.offsetTop > items[i - 1].offsetTop + 2;
        if (debut) li.setAttribute('data-debut-ligne', '');
        else li.removeAttribute('data-debut-ligne');
      });
    };
    marquer();
    const obs = new ResizeObserver(marquer);
    obs.observe(liste);
    return () => obs.disconnect();
  }, [selecteur]);
  return null;
}
