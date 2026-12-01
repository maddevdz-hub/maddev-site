'use client';

import { createContext, useContext, useId, useState, type ReactNode } from 'react';

/**
 * Accordéon « التفاصيل / Détails » des blocs de /services, sur téléphone.
 *
 * Un seul DOM pour toutes les tailles : sous 640 px, le contenu replié est
 * masqué (`max-sm:hidden`) tant que le visiteur n'a pas ouvert les
 * détails ; à partir de 640 px, il est toujours affiché et le bouton
 * n'existe pas (`sm:hidden`). Rien n'est retiré de la page, rien n'est
 * dupliqué.
 *
 * Un même bouton commande plusieurs zones d'un bloc (le visuel, les points,
 * les étapes…) : elles partagent l'état par le contexte.
 */
const Ctx = createContext<{ ouvert: boolean; basculer: () => void; id: string } | null>(null);

export function RepliGroupe({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return <Ctx.Provider value={{ ouvert, basculer: () => setOuvert((v) => !v), id }}>{children}</Ctx.Provider>;
}

export function RepliBouton({ libelle, className = '' }: { libelle: string; className?: string }) {
  const c = useContext(Ctx);
  if (!c) return null;
  return (
    <button
      type="button"
      onClick={c.basculer}
      aria-expanded={c.ouvert}
      aria-controls={`${c.id}-details`}
      className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-line bg-white/[.03] px-4 text-base font-semibold text-txt sm:hidden ${className}`}
    >
      {libelle}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`h-5 w-5 text-coral2 transition-transform duration-200 motion-reduce:transition-none ${c.ouvert ? 'rotate-180' : ''}`}>
        <path d="m6 9.5 6 6 6-6" />
      </svg>
    </button>
  );
}

/**
 * Zone repliable. La première porte l'id que le bouton contrôle ; les
 * suivantes (même bloc) suivent le même état.
 */
export function RepliContenu({ children, className = '', principal = false }: { children: ReactNode; className?: string; principal?: boolean }) {
  const c = useContext(Ctx);
  const ferme = c ? !c.ouvert : false;
  return (
    <div id={principal && c ? `${c.id}-details` : undefined} className={`${ferme ? 'max-sm:hidden' : ''} ${className}`}>
      {children}
    </div>
  );
}
