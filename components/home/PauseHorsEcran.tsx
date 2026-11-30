'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Met en pause les animations CSS de ses enfants tant que le bloc est hors
 * de l'écran : `data-pause` sur le conteneur, et la feuille de style coupe
 * `animation-play-state`. Rien ne tourne pour rien pendant qu'on lit ailleurs.
 */
export function PauseHorsEcran({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.removeAttribute('data-pause');
      else el.setAttribute('data-pause', '');
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} data-pause="" className={className}>
      {children}
    </div>
  );
}
