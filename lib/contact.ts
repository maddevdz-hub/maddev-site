/**
 * Validation du contact (téléphone ou e-mail), partagée par les formulaires
 * (client) et par /api/contact (serveur) : les deux côtés appliquent
 * exactement la même règle, le visiteur n'est jamais refusé par le serveur
 * pour un format que le formulaire a laissé passer.
 *
 * Un téléphone réglé en arabe tape les chiffres arabes-indiens (٠١٢…) ou,
 * selon le clavier, persans (۰۱۲…). En JavaScript, `\d` ne reconnaît que
 * 0-9 : sans normalisation, « ٠٥٥١٥٨٤٥٨١ » était refusé (constaté en
 * production le 1er décembre 2026).
 */

export const LIMITES_CONTACT = {
  name: { min: 2, max: 120 },
  contact: { min: 5, max: 160 },
  message: { min: 5, max: 4000 },
} as const;

/**
 * Le serveur refuse un envoi fait moins de trois secondes après
 * l'affichage du formulaire (signature d'un robot). Le formulaire attend
 * ce délai avant d'envoyer : l'autocomplétion du navigateur, qui remplit
 * tout d'un coup, ne déclenche plus de refus.
 */
export const DELAI_MINIMUM_MS = 3000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
/** Numéro algérien ou international : chiffres, espaces, tirets, points, +. */
const PHONE = /^\+?[0-9\s().-]{8,20}$/;

/** Chiffres arabes-indiens (٠-٩) et persans (۰-۹) → 0-9. */
export function normaliserChiffres(valeur: string): string {
  return valeur.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (c) => {
    const code = c.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

/** Le contact est-il une adresse e-mail ? (le serveur s'en sert pour « Répondre à ».) */
export function estEmail(valeur: string): boolean {
  return EMAIL.test(valeur.trim());
}

/** Un contact valide est soit un e-mail, soit un numéro de téléphone (après normalisation). */
export function contactValide(valeur: string): boolean {
  const v = normaliserChiffres(valeur.trim());
  return EMAIL.test(v) || PHONE.test(v);
}

/** Attend, si besoin, que le délai minimum depuis l'affichage soit écoulé. */
export function attendreDelaiMinimum(affichageMs: number): Promise<void> {
  const reste = DELAI_MINIMUM_MS + 250 - (Date.now() - affichageMs);
  return reste > 0 ? new Promise((r) => setTimeout(r, reste)) : Promise.resolve();
}
