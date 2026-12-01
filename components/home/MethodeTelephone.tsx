import { ArrowIcon, ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { processSteps } from '@/content/process';
import { href, routes, type Locale } from '@/i18n/config';

/**
 * « كيف نعمل / Notre méthode » — accueil, téléphone seulement (sous 640 px).
 *
 * Les quatre premières étapes de /process, jusqu'à la mise en ligne, avec
 * leur titre et leur résumé tels qu'ils sont écrits dans content/process.ts :
 * aucun texte nouveau sur la méthode elle-même. Le lien mène aux cinq
 * étapes détaillées.
 */
const T = {
  surtitre: { ar: 'كيف نعمل', fr: 'Notre méthode' },
  titre: { ar: 'أربع مراحل حتى الإطلاق', fr: 'Quatre étapes jusqu’à la mise en ligne' },
  lien: { ar: 'اطّلع على المراحل الخمس', fr: 'Voir les cinq étapes' },
};

export function MethodeTelephone({ locale }: { locale: Locale }) {
  const etapes = processSteps.slice(0, 4);
  return (
    <section className="border-t border-line sm:hidden">
      <Container>
        <Reveal className="flex flex-col gap-4">
          <Eyebrow>{T.surtitre[locale]}</Eyebrow>
          <h2 className="font-bold leading-[1.12] tracking-tight text-txt">{T.titre[locale]}</h2>
        </Reveal>
        <Reveal as="ol" className="mt-8 flex flex-col">
          {etapes.map((e, i) => (
            <li key={e.slug} className="relative flex gap-4 pb-7 last:pb-0">
              {/* Fil vertical qui relie les étapes. */}
              {i < etapes.length - 1 ? (
                <span aria-hidden="true" className="absolute start-[19px] top-11 h-[calc(100%-2.75rem)] w-px bg-line" />
              ) : null}
              <span aria-hidden="true" className="numerals grid h-10 w-10 shrink-0 place-items-center rounded-full border border-coral/40 bg-brand-soft text-[14px] font-bold text-coral2">
                {e.number}
              </span>
              <div className="flex flex-col gap-1 pt-1.5">
                <h3 className="text-lg font-bold text-txt">{e.title[locale]}</h3>
                <p className="text-base leading-relaxed text-txt2">{e.summary[locale]}</p>
              </div>
            </li>
          ))}
        </Reveal>
        <ButtonLink href={href(locale, routes.process)} variant="secondary" size="lg" className="mt-8 w-full">
          {T.lien[locale]}
          <ArrowIcon className="group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </ButtonLink>
      </Container>
    </section>
  );
}
