import Link from 'next/link';
import { Fragment } from 'react';
import { DDMark } from '@/components/brand/DDMark';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { ArrowIcon, ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Badge';
import { withNumerals } from '@/components/ui/Numerals';
import { ServiceIconGlyph } from '@/components/ui/ServiceIcon';
import { primaryServices } from '@/content/services';
import { href, routes, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries';

/**
 * Hero de l'accueil.
 *
 * AUCUNE animation d'entrée, volontairement. Le titre du hero est l'élément
 * LCP de la page : orchestré, il partait à `opacity: 0` et n'apparaissait
 * qu'une fois React hydraté — le Render Delay représentait alors plus de
 * 80 % du LCP. Le contenu visible au chargement s'affiche donc directement ;
 * `Reveal` est réservé à ce qui apparaît au défilement.
 *
 * Les seules animations qui restent ici sont décoratives et différées
 * (halo, anneaux) : elles ne retiennent aucun texte.
 */
export function Hero({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.home.hero;

  const stats = [t.stats.stack, t.stats.response, t.stats.ratio];

  return (
    <section className="relative isolate overflow-hidden">
      <AmbientBackground patternId="dd-hero" />

      <Container>
        {/*
          Le titre occupe toute la largeur, au-dessus des deux colonnes : dans
          la seule colonne texte (≈ 590 px à 1440), chaque phrase passait sur
          deux lignes. Pleine largeur, chacune tient sur une ligne dès 1280 px,
          sans toucher à la taille de la police (CONTEXTE §6 bis).
        */}
        <div className="grid items-center gap-y-5 py-10 max-sm:gap-y-4 max-sm:pb-10 max-sm:pt-6 sm:gap-y-6 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:gap-x-10 lg:gap-y-8 lg:py-20">
          <div className="flex flex-col items-start gap-5 sm:gap-6 lg:col-span-2">
            {/* Téléphone : le sur-titre devient une étiquette. */}
            <Eyebrow className="max-sm:rounded-full max-sm:border max-sm:border-line max-sm:bg-white/[.03] max-sm:px-3 max-sm:py-1.5 max-sm:text-[11px] max-sm:tracking-[0.1em]">
              {t.eyebrow}
            </Eyebrow>

            <h1
              className="text-[clamp(1.95rem,6.4vw,4.2rem)] font-bold leading-[1.1] tracking-tight text-txt max-sm:text-[clamp(2.5rem,11vw,2.875rem)] max-sm:leading-[1.04] sm:text-[clamp(2.3rem,7.5vw,4.2rem)] sm:leading-[1.08]"
            >
              <NomDeMarque texte={t.titleLine1} />
              <br />
              <span className="text-coral">{t.titleAccent}</span>
            </h1>
          </div>

          {/* Colonne texte */}
          <div className="flex flex-col items-start gap-5 sm:gap-6">
            <p
              className="max-w-xl text-base leading-relaxed text-txt2 sm:text-lg"
            >
              {t.subtitle}
            </p>

            {/*
              UN bouton principal. L'action secondaire permanente est
              « Demander un devis », dans l'en-tête (barre fixe sur mobile) :
              le premier écran porte donc une action principale et une
              secondaire, pas cinq appels à l'action.
            */}
            {/*
              Téléphone : les deux actions côte à côte du premier écran. À
              partir de 640 px, `sm:contents` efface ce conteneur : la mise
              en page reste celle d'avant, avec le seul bouton principal.
            */}
            <div className="flex w-full flex-col gap-3 sm:contents">
              <ButtonLink
                href={href(locale, routes.contact)}
                size="lg"
                className="w-full sm:w-auto"
              >
                {t.ctaPrimary}
                <ArrowIcon className="group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </ButtonLink>
              <ButtonLink
                href={href(locale, routes.services)}
                variant="secondary"
                size="lg"
                className="w-full sm:hidden"
              >
                {t.ctaSecondary}
              </ButtonLink>
            </div>

            {/*
              Les six services, visibles sans défiler. Ce sont des liens de
              navigation, pas des boutons : chacun mène à son bloc de
              /services. Un visiteur doit savoir ce qu'on vend avant de
              toucher à la molette.
            */}
            <nav aria-label={dict.nav.services} className="w-full">
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {primaryServices.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`${href(locale, routes.services)}#${service.slug}`}
                      className="flex min-h-[48px] items-center gap-2.5 rounded-xl border border-line bg-white/[.03] px-3 py-2 text-[14px] font-semibold leading-tight text-txt transition-colors duration-200 hover:border-coral/45 hover:bg-white/[.06]"
                    >
                      <ServiceIconGlyph
                        name={service.glyph}
                        className="h-[18px] w-[18px] shrink-0 text-coral2"
                      />
                      {service.name[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Mini-statistiques */}
            {/* Téléphone : les trois chiffres sur une seule rangée. */}
            <dl
              className="flex w-full flex-wrap items-stretch gap-x-8 gap-y-4 border-t border-line pt-6 max-sm:grid max-sm:grid-cols-3 max-sm:gap-x-3 max-sm:pt-5"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-0.5">
                  <dt className="sr-only">{stat.label}</dt>
                  {/*
                    Seuls les chiffres sont isolés, pas la valeur entière : en
                    arabe, « 24 س » mis tout entier de gauche à droite plaçait
                    l'unité avant le nombre à la lecture.
                  */}
                  <dd className="font-display text-xl font-bold text-txt max-sm:text-lg">
                    {withNumerals(stat.value)}
                  </dd>
                  <dd className="text-xs text-txt2 max-sm:leading-snug">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Colonne visuelle : symbole DD, anneaux rotatifs, halo pulsant */}
          <div
            className="relative mx-auto mt-2 flex aspect-square w-full max-w-[200px] items-center sm:mt-7 sm:max-w-[380px] justify-center lg:mt-0 lg:max-w-[460px]"
          >
            <HeroEmblem alt={t.logoAlt} />
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * Le titre, avec « MADDEV » écrit en latin.
 *
 * En arabe, le mot se retrouve au milieu d'un texte RTL : sans `dir="ltr"`,
 * les signes qui l'entourent (le point final) se placent du mauvais côté. Et
 * sans police latine explicite, il s'écrirait en Cairo — le nom de la marque
 * changerait d'allure d'une langue à l'autre.
 *
 * La taille n'est pas touchée : le mot suit celle du titre.
 */
function NomDeMarque({ texte }: { texte: string }) {
  const morceaux = texte.split('MADDEV');
  if (morceaux.length === 1) return <>{texte}</>;

  return (
    <>
      {morceaux.map((morceau, i) => (
        <Fragment key={i}>
          {i > 0 ? (
            <span dir="ltr" className="font-display-latin">
              MADDEV
            </span>
          ) : null}
          {morceau}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Anneau extérieur de l'emblème : le trait, le texte qui en fait le tour,
 * et le point orbital.
 *
 * Le texte est posé sur un cercle de rayon plus petit que le trait : les
 * capitales montent vers lui sans jamais le toucher.
 *
 * `REPETITIONS` et `LONGUEUR` ferment le cercle exactement. Mesuré dans le
 * navigateur avec getComputedTextLength : à cette taille, trois motifs font
 * 577 unités pour une circonférence de 565, soit 2 % de trop que
 * `textLength` absorbe sur les espacements — l'interlettrage reste donc
 * celui demandé. Sans cela, le dernier motif chevauchait le premier.
 *
 * La taille de police vient de cette mesure : à 7 unités, trois motifs
 * dépassaient de 14 % et `textLength` les tassait visiblement.
 *
 * Police : `--font-space-grotesk` et non `--font-display`, qui devient
 * Cairo en arabe. Le texte est le même, en écriture latine, dans les deux
 * langues — d'où aussi la direction forcée sur le `<text>`.
 */
const MOTIF = 'MADDEV · DÉVELOPPEMENT WEB · ALGÉRIE · ';
const REPETITIONS = 3;
/**
 * Rayon du cercle que suit le texte. Assez en retrait du trait (99,5) pour
 * que les capitales accentuées montent vers lui sans le toucher.
 */
const RAYON_TEXTE = 90;
/** Circonférence de ce cercle. */
const LONGUEUR = 2 * Math.PI * RAYON_TEXTE;

function OuterRing() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      // overflow visible : le point orbital déborde du trait, comme avant.
      className="absolute inset-[4%] animate-spin-slow overflow-visible"
    >
      {/* Le trait de l'anneau : 1 px à l'écran, comme la bordure qu'il remplace. */}
      <circle
        cx="100"
        cy="100"
        r="99.5"
        fill="none"
        stroke="rgba(255,255,255,.14)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      <defs>
        {/* Sens horaire depuis le haut : le texte se lit à l'endroit en
            haut, et se retourne en bas — c'est le propre d'un texte qui
            fait le tour complet. */}
        <path
          id="dd-orbit"
          fill="none"
          d={`M 100 ${100 - RAYON_TEXTE} A ${RAYON_TEXTE} ${RAYON_TEXTE} 0 1 1 99.99 ${100 - RAYON_TEXTE}`}
        />
      </defs>

      <text
        fill="#a8a4ad"
        fillOpacity="0.55"
        fontSize="6.2"
        fontWeight="500"
        letterSpacing="0.28em"
        // direction forcée : en arabe, le <text> héritait du sens RTL de la
        // page et le motif latin partait dans l'autre sens sur le tracé.
        style={{
          fontFamily: 'var(--font-space-grotesk), sans-serif',
          direction: 'ltr',
          unicodeBidi: 'isolate',
        }}
      >
        <textPath
          href="#dd-orbit"
          textLength={LONGUEUR}
          lengthAdjust="spacing"
        >
          {MOTIF.repeat(REPETITIONS)}
        </textPath>
      </text>

      {/* Le point orbital et sa lueur, en haut de l'anneau. */}
      <circle cx="100" cy="0.5" r="5" fill="#ff5a5f" opacity="0.25" />
      <circle cx="100" cy="0.5" r="2.1" fill="#ff5a5f" />
    </svg>
  );
}

/** Le symbole de marque mis en scène : halo, anneaux, points orbitaux. */
function HeroEmblem({ alt }: { alt: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Halo pulsant */}
      <div
        aria-hidden="true"
        className="absolute h-[62%] w-[62%] rounded-full blur-2xl animate-halo"
        style={{
          background:
            'radial-gradient(circle, rgba(255,90,95,.55) 0%, rgba(255,138,95,.18) 55%, transparent 72%)',
        }}
      />

      {/* Anneau extérieur, avec son texte — tourne dans un sens */}
      <OuterRing />

      {/* Anneau intermédiaire — tourne dans l'autre sens */}
      <div
        aria-hidden="true"
        className="absolute inset-[16%] rounded-full border border-dashed border-white/[.09] animate-spin-reverse"
      >
        <span className="absolute -bottom-1 start-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-coral2" />
      </div>

      {/* Anneau intérieur, statique */}
      <div
        aria-hidden="true"
        className="absolute inset-[28%] rounded-full border border-line bg-ink3/40 backdrop-blur-sm"
      />

      <DDMark
        title={alt}
        className="relative w-[38%] drop-shadow-[0_0_28px_rgba(255,90,95,.35)]"
      />
    </div>
  );
}
