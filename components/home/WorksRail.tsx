import Image from 'next/image';
import Link from 'next/link';

import { ArrowIcon } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Badge';
import { RailDefilant } from '@/components/home/RailDefilant';
import { RailVivant } from '@/components/home/mouvement/RailVivant';
import { travaux, travauxEnTete, type Travail } from '@/content/works';
import { site } from '@/content/site';
import type { Locale } from '@/i18n/config';
import { qrSvg } from '@/lib/qr';

/**
 * « أعمالنا / Nos travaux » — le rail de l’accueil.
 *
 * Une rangée de cartes à défilement natif (scroll-snap), une carte par
 * travail : visuel dans un cadre téléphone ou navigateur, statut dit pour ce
 * qu'il est (réalisation, exemple réel, démo), titre, phrase, lien.
 * Ancre #nos-travaux : le bouton de la section « Pensé d'abord pour le
 * téléphone » y renvoie.
 *
 * Sur ordinateur seulement (lg), chaque carte porte un petit QR vers son
 * lien : on regarde le site sur grand écran, on l'essaie sur son téléphone.
 * Généré côté serveur (lib/qr.ts) ; pour les démos internes, l'adresse est
 * absolue, construite depuis site.url (NEXT_PUBLIC_SITE_URL).
 */
export async function WorksRail({ locale }: { locale: Locale }) {
  const t = travauxEnTete;
  const qrs = Object.fromEntries(
    await Promise.all(
      travaux.map(async (travail) => {
        const url = travail.lien.externe ? travail.lien.href : `${site.url}${travail.lien.href}`;
        return [travail.id, await qrSvg(url, { dark: '#14161c', light: '#f7f6f4' })] as const;
      }),
    ),
  );

  return (
    <section id="nos-travaux" className="relative scroll-mt-24 border-t border-line bg-ink2 py-16 sm:py-20 lg:py-28">
      {/* Cascade d'entrée, halo qui suit la souris, écrans qui défilent au survol. */}
      <RailVivant section="#nos-travaux" />
      <RailDefilant
        nombre={travaux.length}
        libelles={{ precedent: t.precedent[locale], suivant: t.suivant[locale], aller: t.aller[locale] }}
        entete={
          <div className="flex max-w-2xl flex-col gap-4">
            <Eyebrow>{t.surtitre[locale]}</Eyebrow>
            <h2 className="text-[clamp(1.75rem,4.2vw,2.6rem)] font-bold leading-[1.12] tracking-tight text-txt">
              {t.titre[locale]}
              <span className="bg-brand bg-clip-text text-transparent">{t.titreAccent[locale]}</span>
            </h2>
            <p className="text-base leading-relaxed text-txt2 sm:text-lg">{t.chapeau[locale]}</p>
          </div>
        }
      >
        {travaux.map((travail) => (
          <Carte key={travail.id} travail={travail} locale={locale} qr={qrs[travail.id]} legendeQr={t.scanner[locale]} />
        ))}
      </RailDefilant>
    </section>
  );
}

const STATUT: Record<Travail['statut'], string> = {
  realisation: 'bg-brand-soft text-coral2',
  exemple: 'border border-coral/50 text-coral2',
  demo: 'border border-line2 text-txt2',
};

function Carte({ travail, locale, qr, legendeQr }: { travail: Travail; locale: Locale; qr: string; legendeQr: string }) {
  const { lien } = travail;
  const contenuLien = (
    <>
      {lien.libelle[locale]}
      <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
    </>
  );
  const classeLien =
    'group inline-flex min-h-[44px] w-fit shrink-0 items-center gap-1.5 whitespace-nowrap text-[15px] font-semibold text-coral2 transition-colors hover:text-coral';

  return (
    <li
      data-carte
      className="carte-vivante flex w-[82vw] max-w-[400px] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-line bg-ink3 sm:w-[400px]"
    >
      {/* carte-visuel : la fenêtre ; carte-visuel-cadre s'agrandit légèrement au survol (globals.css). */}
      <div className="carte-visuel relative h-[300px] overflow-hidden bg-ink">
        <div className="carte-visuel-cadre absolute inset-0">
          <Visuel travail={travail} locale={locale} />
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start gap-3 p-6">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-[.1em] rtl:text-[13px] rtl:tracking-normal ${STATUT[travail.statut]}`}
        >
          {travail.libelleStatut[locale]}
        </span>
        <h3 className="text-[20px] font-bold leading-snug text-txt">{travail.titre[locale]}</h3>
        <p className="flex-1 text-[15px] leading-relaxed text-txt2">{travail.phrase[locale]}</p>
        <div className="flex w-full items-center justify-between gap-4">
          {lien.externe ? (
            <a href={lien.href} target="_blank" rel="noopener" className={classeLien}>
              {contenuLien}
            </a>
          ) : (
            <Link href={lien.href} className={classeLien}>
              {contenuLien}
            </Link>
          )}
          {/* Ordinateur seulement : le QR vers le même lien, et sa légende. */}
          <div className="hidden items-center gap-3 lg:flex">
            <span className="max-w-[9.5rem] text-end text-[12px] leading-snug text-txt2">{legendeQr}</span>
            <span
              aria-hidden="true"
              // Marge claire de 4 px : la zone de silence dont un lecteur a besoin.
              className="block h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[10px] bg-[#f7f6f4] p-1 [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          </div>
        </div>
      </div>
    </li>
  );
}

/** Cadre téléphone : coins 34 px, ombre flottante. */
function Telephone({ src, width, height, alt, className = '' }: { src: string; width: number; height: number; alt: string; className?: string }) {
  return (
    <div className={`w-[160px] rounded-[34px] border border-line2 bg-ink3 p-1.5 shadow-[0_34px_60px_-22px_rgba(0,0,0,.85)] ${className}`}>
      <div className="overflow-hidden rounded-[28px]">
        {/* carte-ecran : défile au survol quand la capture dépasse la fenêtre (RailVivant). */}
        <Image src={src} alt={alt} width={width} height={height} sizes="160px" className="carte-ecran h-auto w-full" />
      </div>
    </div>
  );
}

function Visuel({ travail, locale }: { travail: Travail; locale: Locale }) {
  const v = travail.visuel;
  const alt = travail.titre[locale];

  if (v.type === 'navigateur') {
    return (
      <div className="absolute inset-x-6 top-8 overflow-hidden rounded-2xl border border-line2 bg-ink3 shadow-[0_30px_60px_-28px_rgba(0,0,0,.85)]">
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
        </div>
        <Image src={v.src} alt={alt} width={v.width} height={v.height} sizes="(min-width: 640px) 352px, 75vw" className="h-auto w-full" />
      </div>
    );
  }

  if (v.type === 'telephone') {
    return (
      <>
        {v.halo ? (
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/3 rounded-full bg-coral/25 blur-3xl"
          />
        ) : null}
        <Telephone src={v.src} width={v.width} height={v.height} alt={alt} className="absolute left-1/2 top-7 -translate-x-1/2" />
      </>
    );
  }

  return (
    <>
      <Telephone
        src={v.derriere.src}
        width={v.derriere.width}
        height={v.derriere.height}
        alt=""
        className="absolute start-[calc(50%-150px)] top-16 opacity-90 rtl:start-auto rtl:end-[calc(50%-150px)]"
      />
      <Telephone
        src={v.devant.src}
        width={v.devant.width}
        height={v.devant.height}
        alt={alt}
        className="absolute end-[calc(50%-150px)] top-6 rtl:end-auto rtl:start-[calc(50%-150px)]"
      />
    </>
  );
}
