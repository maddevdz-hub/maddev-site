import { DebutsDeLigne } from '@/components/home/DebutsDeLigne';
import { PauseHorsEcran } from '@/components/home/PauseHorsEcran';
import { bandeActivites } from '@/content/activites';
import type { Locale } from '@/i18n/config';

/**
 * « نعمل مع / Nous travaillons avec » + les activités, sur une ligne qui défile
 * lentement (CSS, globals.css : .bande-*). Le préfixe reste fixe au début
 * de la ligne ; la liste défile dans le sens de lecture, fondue sur les deux
 * bords, en pause au survol et hors écran.
 *
 * La liste est rendue deux fois pour une boucle sans à-coup ; la copie est
 * aria-hidden, les lecteurs d'écran ne lisent la liste qu'une fois.
 * prefers-reduced-motion : bande immobile, centrée, qui passe à la ligne,
 * sans point séparateur en début ni en fin de ligne (DebutsDeLigne).
 */
export function BandeActivites({ locale }: { locale: Locale }) {
  const { prefixe, elements } = bandeActivites;
  const id = 'bande-activites-prefixe';
  const liste = (copie: boolean) => (
    <ul
      {...(copie ? { 'aria-hidden': true } : { 'aria-labelledby': id, 'data-bande-principale': '' })}
      className={['bande-liste flex shrink-0 items-center', copie ? 'bande-copie' : ''].join(' ')}
    >
      {elements[locale].map((e) => (
        <li key={e} className="bande-element whitespace-nowrap text-[14px] text-txt2">
          {e}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="bande flex items-center gap-4 border-t border-line py-5">
      <p id={id} className="shrink-0 whitespace-nowrap text-[14px] font-semibold text-coral2">
        {prefixe[locale]}
      </p>
      <PauseHorsEcran className="bande-fenetre min-w-0 flex-1 overflow-hidden">
        <div className="bande-piste flex w-max">
          {liste(false)}
          {liste(true)}
        </div>
      </PauseHorsEcran>
      <DebutsDeLigne selecteur="[data-bande-principale]" />
    </div>
  );
}
