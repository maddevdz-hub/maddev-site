import { ArrowIcon, ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { FilMethode } from '@/components/home/mouvement/FilMethode';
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
        {/*
          Un seul fil, sous les pastilles : la trace corail se dessine au fil
          du défilement et chaque étape s'allume quand elle l'atteint (FilMethode).
        */}
        <FilMethode className="relative mt-8 flex flex-col">
          <span aria-hidden="true" className="absolute bottom-5 start-[19px] top-5 w-px bg-line" />
          <span aria-hidden="true" className="fil-methode-trace absolute bottom-5 start-[19px] top-5 w-px bg-coral" />
          {etapes.map((e) => (
            <li key={e.slug} className="relative flex gap-4 pb-7 last:pb-0">
              <span aria-hidden="true" className="etape-pastille numerals relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-coral/40 bg-ink2 text-[14px] font-bold text-coral2">
                {e.number}
              </span>
              <div className="flex flex-col gap-1 pt-1.5">
                <h3 className="text-lg font-bold text-txt">{e.title[locale]}</h3>
                <p className="text-base leading-relaxed text-txt2">{e.summary[locale]}</p>
              </div>
            </li>
          ))}
        </FilMethode>
        <ButtonLink href={href(locale, routes.process)} variant="secondary" size="lg" className="mt-8 w-full">
          {T.lien[locale]}
          <ArrowIcon className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </ButtonLink>
      </Container>
    </section>
  );
}
