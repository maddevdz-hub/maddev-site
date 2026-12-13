import type { Locale } from '@/i18n/config';

/**
 * Champ piège anti-robots.
 *
 * Invisible pour un visiteur — y compris pour un lecteur d'écran, grâce à
 * aria-hidden et tabIndex={-1} : personne d'humain ne peut l'atteindre, ni
 * à la souris, ni au clavier, ni à la synthèse vocale. Les robots, eux,
 * lisent le HTML et remplissent tous les champs qu'ils trouvent.
 *
 * On le cache en le sortant de l'écran plutôt qu'avec `display: none` :
 * certains robots ignorent les champs masqués de cette façon.
 *
 * Le libellé suit la langue de la page : un texte français dans une page
 * arabe est une faute de langue, même invisible (lang, direction, outils).
 */
const LIBELLE: Record<Locale, string> = {
  ar: 'لا تملأ هذا الحقل',
  fr: 'Ne remplissez pas ce champ',
};

export function HoneypotField({ locale, name = 'company' }: { locale: Locale; name?: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
    >
      <label htmlFor={`${name}-hp`}>
        {LIBELLE[locale]}
        <input
          id={`${name}-hp`}
          type="text"
          name={name}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </label>
    </div>
  );
}
