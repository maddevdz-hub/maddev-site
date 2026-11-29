import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { ArrowIcon, ButtonLink } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/Check';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Badge';
import { withNumerals } from '@/components/ui/Numerals';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ShowcaseFigure } from '@/components/services/ShowcaseVisuals';
import {
  CAPTURE,
  DEMO_URBEX,
  capturesUrbex,
  urbex,
  type CleCapture,
} from '@/content/etudes-de-cas/urbex';
import { site } from '@/content/site';
import { isLocale, routes, type Locale } from '@/i18n/config';
import { openGraph } from '@/lib/metadata';

/**
 * Étude de cas URBEX.
 *
 * Proposition conçue pour URBEX, publiée avec l'accord écrit du gérant —
 * pas un client (CONTEXTE.md §5). La page porte l'identité MADDEV ; seules
 * les captures, dans leurs cadres de téléphone, montrent celle d'URBEX.
 * Aucune statistique de résultat : le menu n'est pas en ligne chez eux.
 *
 * L'en-tête n'est pas animé : c'est lui le LCP. Le reste apparaît au
 * défilement.
 */

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  if (!isLocale(params.locale)) return {};
  const l = params.locale;
  return {
    title: { absolute: urbex.meta.title[l] },
    description: urbex.meta.description[l],
    alternates: {
      canonical: `/${l}${routes.urbex}`,
      languages: {
        ar: `/ar${routes.urbex}`,
        fr: `/fr${routes.urbex}`,
        'x-default': `/ar${routes.urbex}`,
      },
    },
    openGraph: openGraph({
      locale: l,
      title: urbex.meta.title[l],
      description: urbex.meta.description[l],
      path: routes.urbex,
    }),
  };
}

function Telephone({ capture, alt }: { capture: CleCapture; alt: string }) {
  return (
    <ShowcaseFigure
      visual={{ kind: 'capture', src: capturesUrbex[capture], frame: 'phone', ...CAPTURE }}
      alt={alt}
    />
  );
}

export default function UrbexPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const l = params.locale as Locale;
  const t = urbex;
  const whatsapp = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(t.appel.message[l])}`;

  return (
    <>
      {/* 1. En-tête */}
      <section className="relative isolate overflow-hidden py-14 sm:py-16 lg:py-20">
        <AmbientBackground patternId="dd-urbex" intensity="soft" />
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
            <div className="flex flex-col items-start gap-5 sm:gap-6">
              <Eyebrow>{t.mention[l]}</Eyebrow>
              <h1 className="text-[clamp(2.1rem,6vw,3.6rem)] font-bold leading-[1.1] tracking-tight text-txt">
                {t.entete.titre[l]}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-txt2 sm:text-lg">{t.entete.sousTitre[l]}</p>
              <ButtonLink href={DEMO_URBEX} external size="lg" className="w-full sm:w-auto">
                {t.entete.bouton[l]}
                <ArrowIcon className="group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </ButtonLink>
              <p className="text-[13px] text-txt2">{t.entete.noteDemo[l]}</p>
            </div>
            <Telephone capture="accueil" alt={t.entete.titre[l]} />
          </div>
        </Container>
      </section>

      {/* 2. Ce qu'on a constaté */}
      <Section tone="alt" bordered>
        <Reveal>
          <SectionHeading title={t.constat.titre[l]} subtitle={t.constat.intro[l]} />
        </Reveal>
        <RevealGroup as="ul" className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {t.constat.faits.map((f) => {
            const valeur = typeof f.valeur === 'string' ? f.valeur : f.valeur[l];
            return (
              <RevealItem as="li" key={f.libelle.fr} className="card flex flex-col gap-1.5 p-5">
                <span className="font-display text-[28px] font-bold leading-none text-txt">{withNumerals(valeur)}</span>
                <span className="text-[13.5px] leading-snug text-txt2">{withNumerals(f.libelle[l])}</span>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <Reveal className="mt-14">
          <h3 className="text-[clamp(1.35rem,3vw,1.75rem)] font-bold leading-tight text-txt">{t.constat.titreDifficultes[l]}</h3>
        </Reveal>
        <RevealGroup as="ol" className="mt-6 grid gap-4 sm:grid-cols-2">
          {t.constat.difficultes.map((d, i) => (
            <RevealItem as="li" key={d.titre.fr} className="card flex gap-4 p-6">
              <span className="font-display text-[22px] font-bold leading-none text-coral2">{withNumerals(String(i + 1))}</span>
              <span>
                <span className="block text-[17px] font-bold text-txt">{d.titre[l]}</span>
                <span className="mt-1.5 block text-[15px] leading-relaxed text-txt2">{d.texte[l]}</span>
              </span>
            </RevealItem>
          ))}
        </RevealGroup>
      </Section>

      {/* 3. La solution en quatre étapes */}
      <Section bordered>
        <Reveal>
          <SectionHeading title={t.solution.titre[l]} />
        </Reveal>
        <ol className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {t.solution.etapes.map((e, i) => (
            <Reveal as="li" key={e.titre.fr} delay={i * 0.05} className="flex flex-col gap-5">
              <Telephone capture={e.capture} alt={e.titre[l]} />
              <div>
                <span className="font-display text-[15px] font-bold text-coral2">{withNumerals(String(i + 1))}</span>
                <h3 className="mt-1 text-[19px] font-bold leading-snug text-txt">{e.titre[l]}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-txt2">{e.texte[l]}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mx-auto mt-16 max-w-xl">
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[.14em] text-txt2 rtl:text-[14px] rtl:tracking-normal">
            {t.solution.titreMessage[l]}
          </p>
          {/* Le message exact, tel que la démo le compose. */}
          <div className="rounded-2xl border border-[#25d366]/30 bg-[#0b141a] p-5 sm:p-6">
            <span className="inline-block rounded-md bg-[#25d366] px-2 py-0.5 text-[12px] font-bold text-[#0b141a]">WhatsApp</span>
            <pre
              dir={l === 'ar' ? 'rtl' : 'ltr'}
              className="mt-3 whitespace-pre-wrap break-words font-body text-[14.5px] leading-relaxed text-[#e9edef]"
            >
              {t.solution.message[l].join('\n')}
            </pre>
          </div>
        </Reveal>
      </Section>

      {/* 4. Commander avant d'arriver */}
      <Section tone="alt" bordered>
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
          <div>
            <Reveal>
              <SectionHeading title={t.emporter.titre[l]} subtitle={t.emporter.texte[l]} />
            </Reveal>
            <RevealGroup as="ol" className="mt-10 flex flex-col gap-0">
              {t.emporter.frise.map((f, i) => (
                <RevealItem as="li" key={f.heure} className="relative flex gap-5 pb-8 last:pb-0">
                  {i < t.emporter.frise.length - 1 ? (
                    <span aria-hidden="true" className="absolute start-[2.1rem] top-9 h-[calc(100%-2.25rem)] w-px bg-line2" />
                  ) : null}
                  <span dir="ltr" className="relative z-10 flex h-9 w-[4.2rem] shrink-0 items-center justify-center rounded-full border border-coral/30 bg-ink font-display text-[14px] font-bold text-coral2">
                    {f.heure}
                  </span>
                  <p className="pt-1.5 text-[15.5px] leading-relaxed text-txt">{withNumerals(f.texte[l])}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
          <Reveal>
            <Telephone capture="aEmporter" alt={t.emporter.titre[l]} />
          </Reveal>
        </div>
      </Section>

      {/* 5. Ce que trouve le client */}
      <Section bordered>
        <div className="grid gap-12 lg:grid-cols-[1.25fr_.75fr] lg:gap-16">
          <div>
            <Reveal>
              <SectionHeading title={t.client.titre[l]} />
            </Reveal>
            <RevealGroup as="ul" className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {t.client.fonctions.map((f) => (
                <RevealItem as="li" key={f.titre.fr} className="flex gap-3">
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>
                    <span className="block text-[16px] font-bold text-txt">{f.titre[l]}</span>
                    <span className="mt-1 block text-[14.5px] leading-relaxed text-txt2">{f.texte[l]}</span>
                  </span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            <Reveal>
              <Telephone capture="filtres" alt={t.client.fonctions[1].titre[l]} />
            </Reveal>
            <Reveal delay={0.05}>
              <Telephone capture="recuQuartier" alt={t.client.fonctions[2].titre[l]} />
            </Reveal>
          </div>
        </div>
      </Section>

      {/* 6. Ce que gagne le restaurant */}
      <Section tone="alt" bordered>
        <div className="grid items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <Telephone capture="etoiles" alt={t.restaurant.gains[0].titre[l]} />
          </Reveal>
          <div className="order-1 lg:order-2">
            <Reveal>
              <SectionHeading title={t.restaurant.titre[l]} />
            </Reveal>
            <RevealGroup as="ul" className="mt-10 grid gap-4">
              {t.restaurant.gains.map((g) => (
                <RevealItem as="li" key={g.titre.fr} className="card p-6">
                  <span className="block text-[17px] font-bold text-txt">{g.titre[l]}</span>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-txt2">{g.texte[l]}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </Section>

      {/* 7. Le QR code */}
      <Section bordered>
        <Reveal>
          <SectionHeading title={t.qr.titre[l]} subtitle={t.qr.intro[l]} />
        </Reveal>
        <div className="mt-10 grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-2 gap-4">
              {t.qr.codes.map((c) => (
                <Reveal key={c.src}>
                  <a
                    href={c.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center gap-3 rounded-2xl border border-line bg-ink2 p-4 transition-colors hover:border-coral/40"
                  >
                    <span className="block w-full rounded-xl bg-white p-2">
                      <Image src={c.src} alt={`QR — ${c.legende[l]}`} width={240} height={240} className="h-auto w-full" unoptimized />
                    </span>
                    <span className="text-[14px] font-semibold text-txt">{withNumerals(c.legende[l])}</span>
                  </a>
                </Reveal>
              ))}
            </div>
            <Reveal className="mx-auto w-full max-w-[240px]">
              <Telephone capture="table" alt={t.qr.codes[1].legende[l]} />
            </Reveal>
          </div>
          <RevealGroup as="ul" className="grid content-start gap-4 sm:grid-cols-2">
            {t.qr.raisons.map((r) => (
              <RevealItem as="li" key={r.titre.fr} className="card p-6">
                <span className="block text-[16.5px] font-bold text-txt">{r.titre[l]}</span>
                <span className="mt-1.5 block text-[14.5px] leading-relaxed text-txt2">{r.texte[l]}</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Section>

      {/* 8. Prochaines étapes prévues */}
      <Section tone="alt" bordered>
        <Reveal>
          <SectionHeading title={t.suite.titre[l]} subtitle={t.suite.note[l]} />
        </Reveal>
        <RevealGroup as="ul" className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.suite.etapes.map((e) => (
            <RevealItem as="li" key={e.fr} className="flex items-center gap-3 rounded-2xl border border-dashed border-line2 px-5 py-4">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-coral2/70" />
              <span className="text-[15px] font-semibold leading-snug text-txt">{withNumerals(e[l])}</span>
            </RevealItem>
          ))}
        </RevealGroup>
      </Section>

      {/* 9. Appel à l'action */}
      <section className="relative isolate overflow-hidden py-20 lg:py-28">
        <AmbientBackground patternId="dd-urbex-cta" intensity="soft" />
        <Container>
          <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <h2 className="text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-tight tracking-tight text-txt">{t.appel.titre[l]}</h2>
            <p className="text-base leading-relaxed text-txt2 sm:text-lg">{t.appel.texte[l]}</p>
            <ButtonLink href={whatsapp} external size="lg">
              {t.appel.bouton[l]}
              <ArrowIcon className="group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
