import Link from 'next/link';

import { DebutsDeLigne } from '@/components/home/DebutsDeLigne';
import { PauseHorsEcran } from '@/components/home/PauseHorsEcran';
import { bandeServices } from '@/content/bande-services';
import { href, routes, type Locale } from '@/i18n/config';

/**
 * Bande des services, sous les quatre promesses de l'accueil : ce que nous
 * faisons, sur une ligne qui défile lentement (CSS, globals.css : .bande-*),
 * sans préfixe. Chaque service mène à son bloc de /services.
 *
 * Défilement dans le sens de lecture, fondu sur les deux bords, en pause au
 * survol, au focus clavier et hors écran.
 *
 * La liste est rendue deux fois pour une boucle sans à-coup. La copie est
 * aria-hidden et ses liens hors tabulation (tabIndex -1) : chaque service
 * n'est lu et tabulé qu'une fois.
 * prefers-reduced-motion : bande immobile, centrée, qui passe à la ligne,
 * sans séparateur en début ni en fin de ligne (DebutsDeLigne).
 */
const LIBELLE = { ar: 'خدماتنا', fr: 'Nos services' };

export function BandeServices({ locale }: { locale: Locale }) {
  const liste = (copie: boolean) => (
    <ul
      {...(copie ? { 'aria-hidden': true } : { 'data-bande-principale': '' })}
      className={['bande-liste flex shrink-0 items-center', copie ? 'bande-copie' : ''].join(' ')}
    >
      {bandeServices.map((s) => (
        <li key={s.slug} className="bande-element whitespace-nowrap">
          <Link
            href={`${href(locale, routes.services)}#${s.slug}`}
            tabIndex={copie ? -1 : undefined}
            /*
              Cible tactile de 44 px (WCAG 2.5.5), sans rien déplacer : la
              marge négative (1lh − 44 px) / 2 rend au lien la place exacte
              de sa ligne, quelle que soit la langue ou la taille du texte.
              Bornée à 0 : une ligne déjà plus haute que 44 px ne bouge pas.
            */
            className="bande-lien my-[min(0px,calc((1lh_-_44px)/2))] inline-flex min-h-[44px] items-center font-display text-[20px] font-semibold text-txt transition-colors hover:text-coral2 sm:text-[24px]"
          >
            {s[locale]}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label={LIBELLE[locale]} className="bande border-t border-line py-3 sm:py-4">
      <PauseHorsEcran className="bande-fenetre overflow-hidden py-3">
        <div className="bande-piste flex w-max">
          {liste(false)}
          {liste(true)}
        </div>
      </PauseHorsEcran>
      <DebutsDeLigne selecteur="[data-bande-principale]" />
    </nav>
  );
}
