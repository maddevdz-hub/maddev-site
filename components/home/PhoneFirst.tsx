import Image from 'next/image';

import { DDMarkMono } from '@/components/brand/DDMark';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Badge';
import { PauseHorsEcran } from '@/components/home/PauseHorsEcran';
import {
  colonnesTelephones,
  telephoneCentral,
  telephoneDabord,
  type IconeAtout,
} from '@/content/telephone-dabord';
import type { Locale } from '@/i18n/config';
import { qrSvg } from '@/lib/qr';

/**
 * « نصنع للهاتف أوّلًا / Pensé d'abord pour le téléphone ».
 *
 * À gauche (au début de la ligne) le texte et quatre atouts ; à droite une
 * scène : trois colonnes de captures réelles qui défilent lentement en sens
 * alterné, voilées, et au centre un téléphone net sur l'exemple URBEX, avec
 * la « zone du pouce » qui pulse en bas de l'écran. Captures en WebP 400 px
 * (npm run telephones:accueil), moins de 400 Ko au total.
 *
 * Les colonnes sont décoratives (aria-hidden). Animations en CSS
 * (globals.css), en pause hors écran, coupées avec prefers-reduced-motion.
 */
export async function PhoneFirst({ locale }: { locale: Locale }) {
  const t = telephoneDabord;
  const qr = await qrSvg(t.qr.url, { dark: '#14161c', light: '#f7f6f4' });

  return (
    <section className="relative isolate overflow-hidden border-t border-line py-16 sm:py-20 lg:py-28">
      {/* Filigrane DD, un seul symbole dans un coin, entièrement dans la section. */}
      <DDMarkMono
        className="pointer-events-none absolute bottom-6 end-6 -z-10 hidden h-auto w-[320px] opacity-[.06] sm:block"
        color="#f4f2ef"
      />
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          {/* Texte */}
          <div className="flex flex-col items-start gap-5">
            <Eyebrow>{t.surtitre[locale]}</Eyebrow>
            <h2 className="text-[clamp(1.75rem,4.2vw,2.6rem)] font-bold leading-[1.12] tracking-tight text-txt">
              {t.titre[locale]}
              <span className="bg-brand bg-clip-text text-transparent">{t.titreAccent[locale]}</span>
            </h2>
            <p className="text-base leading-relaxed text-txt2 sm:text-lg">{t.chapeau[locale]}</p>

            <ul className="mt-2 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              {t.atouts.map((a) => (
                <li key={a.icone} className="card flex flex-col gap-3 p-5">
                  <span className="grid h-[38px] w-[38px] place-items-center rounded-xl bg-brand-soft text-coral2">
                    <Icone nom={a.icone} />
                  </span>
                  <span className="text-[16px] font-bold text-txt">{a.titre[locale]}</span>
                  <span className="text-[14.5px] leading-relaxed text-txt2">{a.texte[locale]}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex w-full flex-col items-start gap-4">
              <ButtonLink href="#nos-travaux" raw size="lg" className="w-full sm:w-auto">
                {t.bouton[locale]}
              </ButtonLink>
              {/* Ordinateur seulement : la carte affichée, à essayer sur son téléphone. */}
              <div className="hidden items-center gap-3 lg:flex">
                <span className="max-w-[10rem] text-end text-[12px] leading-snug text-txt2">{t.qr.legende[locale]}</span>
                <span
                  aria-hidden="true"
                  className="block h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[10px] bg-[#f7f6f4] p-1 [&>svg]:h-full [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: qr }}
                />
              </div>
            </div>
            <p className="text-[13px] text-txt2">{t.note[locale]}</p>
          </div>

          {/*
            Scène. Sur ordinateur, elle s'étend jusqu'au bord de la section
            (côté opposé au texte) pour que les colonnes soient entières ; le
            téléphone est légèrement décalé vers le texte, ce qui laisse la
            place à l'étiquette « Zone du pouce » à l'extérieur du cadre.
          */}
          <PauseHorsEcran className="relative h-[460px] lg:-me-[calc(2rem+max(0px,(100vw-1180px)/2))] lg:h-[640px]">
            {/* Colonnes : masque qui fond les quatre bords (globals.css). */}
            <div aria-hidden="true" className="pf-masque absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 flex justify-center gap-4 opacity-[.42] lg:gap-5">
                {colonnesTelephones.map((colonne, i) => (
                  <div key={i} className={['w-[150px] shrink-0 lg:w-[176px]', i === 2 ? 'hidden xl:block' : ''].join(' ')}>
                    <div
                      className={['pf-defile flex flex-col gap-4 lg:gap-5', i % 2 === 1 ? 'pf-defile-inverse' : ''].join(' ')}
                      style={{ ['--pf-duree' as string]: `${40 + i * 6}s` }}
                    >
                      {/* Contenu dupliqué : la boucle reprend sans à-coup. */}
                      {[...colonne, ...colonne].map((src, j) => (
                        <Ecran key={j} src={src} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Halo et téléphone central */}
            <span
              aria-hidden="true"
              className="absolute start-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-coral/25 blur-3xl rtl:translate-x-1/2 lg:start-[45%]"
            />
            <div className="absolute start-1/2 top-1/2 w-[220px] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 lg:start-[45%] lg:w-[250px] xl:w-[280px]">
              <div className="rounded-[36px] border border-line2 bg-ink3 p-2 shadow-[0_40px_80px_-24px_rgba(0,0,0,.9)]">
                <div className="relative overflow-hidden rounded-[29px]">
                  <Image
                    src={telephoneCentral}
                    alt={t.titreAccent[locale]}
                    width={400}
                    height={866}
                    sizes="280px"
                    unoptimized
                    className="block h-auto w-full"
                  />
                  {/*
                    Zone du pouce : halo centré sur le bouton de commande
                    (80 % de la hauteur de la capture). Centré par marges et
                    non par translate : l'animation pf-pouce utilise transform.
                  */}
                  <span
                    aria-hidden="true"
                    className="pf-pouce absolute left-1/2 top-[80.3%] -ml-[65%] -mt-[60px] h-[120px] w-[130%] bg-[radial-gradient(ellipse_at_center,rgba(255,140,120,.9),rgba(255,90,95,.35)_45%,rgba(255,90,95,0)_70%)] mix-blend-screen"
                  />
                </div>
              </div>
              {/*
                Étiquette, ordinateur seulement : hors du cadre, côté opposé au
                texte, reliée par un trait et un point corail posé sur le bord
                du cadre à la hauteur du bouton de commande.
              */}
              <div
                aria-hidden="true"
                className="absolute start-[calc(100%-4px)] top-[calc(9px+(100%-18px)*.803)] hidden -translate-y-1/2 items-center lg:flex"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-coral shadow-[0_0_0_3px_rgba(255,90,95,.25)]" />
                <span className="h-px w-5 bg-coral/70" />
                <span className="whitespace-nowrap rounded-full border border-coral/50 bg-ink/90 px-3 py-1 text-[12px] font-semibold text-coral2">
                  {t.etiquettePouce[locale]}
                </span>
              </div>
            </div>
          </PauseHorsEcran>
        </div>
      </Container>
    </section>
  );
}

function Ecran({ src }: { src: string }) {
  return (
    <div className="overflow-hidden rounded-[26px] border border-line2 bg-ink3 p-1">
      <Image
        src={src}
        alt=""
        width={400}
        height={831}
        sizes="196px"
        unoptimized
        loading="lazy"
        className="block aspect-[400/831] h-auto w-full rounded-[22px] object-cover object-top"
      />
    </div>
  );
}

function Icone({ nom }: { nom: IconeAtout }) {
  const commun = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'h-5 w-5',
  };
  switch (nom) {
    case 'pouce':
      return (
        <svg {...commun}>
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
          <path d="M9.5 17.5h5" />
          <circle cx="12" cy="13" r="1.6" />
        </svg>
      );
    case 'eclair':
      return (
        <svg {...commun}>
          <path d="M13 2.5 5.5 13.5h6l-1 8 7.5-11h-6z" />
        </svg>
      );
    case 'message':
      return (
        <svg {...commun}>
          <path d="M4 19.5l1.3-3.8A8 8 0 1 1 8 18.6z" />
          <path d="M9 11.5h6M9 8.5h4" />
        </svg>
      );
    case 'lecture':
      return (
        <svg {...commun}>
          <path d="M4 18 8.5 6l4.5 12M5.6 14h5.8" />
          <path d="M15 18v-5.5a2.5 2.5 0 0 1 5 0V18M15 15.5h5" />
        </svg>
      );
  }
}
