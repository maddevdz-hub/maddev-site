/**
 * Aides partagées par les composants de mouvement de l'accueil.
 * Aucune librairie : IntersectionObserver et requestAnimationFrame.
 */
export const mouvementReduit = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Pointeur précis (souris) : les effets qui suivent le pointeur ne servent qu'ici. */
export const pointeurPrecis = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Un élément sous la ligne de flottaison peut être « armé » (caché puis
 * révélé) ; un élément déjà à l'écran ne l'est jamais : il ne doit ni
 * disparaître ni clignoter après l'hydratation.
 */
export const sousLaLigne = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

/** Observe une seule entrée à l'écran, puis se débranche. */
export function aLEntree(el: Element, rappel: () => void, seuil = 0.15): () => void {
  const obs = new IntersectionObserver(
    (entrees) => {
      if (entrees.some((e) => e.isIntersecting)) {
        rappel();
        obs.disconnect();
      }
    },
    { threshold: seuil },
  );
  obs.observe(el);
  return () => obs.disconnect();
}
