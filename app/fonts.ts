import { Space_Grotesk, Outfit, Cairo, Tajawal } from 'next/font/google';

/**
 * Les quatre familles de la charte, exposées en variables CSS.
 * globals.css choisit ensuite la paire display/body selon html[lang].
 * `display: 'swap'` partout : le texte s'affiche tout de suite dans la
 * police de repli ajustée, puis bascule sans décalage.
 *
 * ── Préchargement : seulement ce que montre le premier écran ─────────────
 * Le site déployé préchargeait 12 fichiers. Tajawal en était l'essentiel :
 * c'est une police statique, un fichier par graisse et par sous-ensemble
 * (4 × 2 = 8). Les trois autres sont des polices variables : un seul fichier
 * par sous-ensemble couvre toutes leurs graisses.
 *
 * next/font précharge par famille, jamais par graisse. D'où :
 *   - titre latin  : Space Grotesk, sous-ensemble latin    → 1 fichier
 *   - titre arabe  : Cairo, sous-ensemble arabe            → 1 fichier
 *   - texte        : Outfit, sous-ensemble latin           → 1 fichier
 *   - Tajawal      : pas de préchargement (il en coûtait 8).
 * `subsets` ne règle que le préchargement : le CSS déclare toujours tous
 * les sous-ensembles (unicode-range), les chiffres et le latin de Cairo
 * restent donc disponibles.
 *
 * ── Graisses ─────────────────────────────────────────────────────────────
 * Relevées au navigateur sur toutes les pages FR et AR (graisse calculée de
 * chaque texte, novembre 2026) : Cairo n'est jamais demandé en 900, ni
 * Tajawal en 800 — retirés. Space Grotesk 500 sert (titres sans graisse
 * explicite), Outfit et Tajawal servent en 400, 500, 600 et 700 (le 600 de
 * Tajawal se rend en 700, qu'il n'a pas).
 */

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
  preload: true,
});

export const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
  preload: true,
});

export const cairo = Cairo({
  // Préchargé pour l'arabe seulement ; le latin reste déclaré dans le CSS.
  subsets: ['arabic'],
  weight: ['700'],
  variable: '--font-cairo',
  display: 'swap',
  preload: true,
});

export const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700'],
  variable: '--font-tajawal',
  display: 'swap',
  preload: false,
});

/** Toutes les variables sont montées sur <html> : la bascule ne recharge rien. */
export const fontVariables = [
  spaceGrotesk.variable,
  outfit.variable,
  cairo.variable,
  tajawal.variable,
].join(' ');
