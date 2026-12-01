import Link from 'next/link';
import { ArrowIcon, ButtonLink } from '@/components/ui/Button';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ServiceIconBadge } from '@/components/ui/ServiceIcon';
import { primaryServices, serviceGroups } from '@/content/services';
import { etiquettesServices, ongletsServices } from '@/content/accueil-telephone';
import { ServicesOnglets } from '@/components/home/ServicesOnglets';
import { href, routes, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries';

/**
 * Aperçu des services — chaque carte mène à son bloc détaillé.
 *
 * Les huit services principaux, rangés par groupe comme sur /services
 * (plan V2) : pour vendre, pour organiser, pour être trouvé. Les offres
 * secondaires ont leur carte en bas de /services ; les mettre ici en ferait
 * des égales des autres alors qu'elles se commandent rarement.
 */
export function ServicesPreview({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.home.services;

  return (
    <Section tone="alt">
      <div className="flex flex-col gap-10">
        <Reveal>
          <SectionHeading
            eyebrow={t.eyebrow}
            title={t.title}
            subtitle={t.subtitle}
          />
        </Reveal>

        {/* Téléphone : trois onglets et des lignes compactes (sous 640 px). */}
        <Reveal className="sm:hidden">
          <ServicesOnglets
            locale={locale}
            groupes={serviceGroups.map((groupe) => ({
              id: groupe.id,
              onglet: ongletsServices[groupe.id][locale],
              lignes: primaryServices
                .filter((service) => service.group === groupe.id)
                .map((service) => ({
                  slug: service.slug,
                  href: `${href(locale, routes.services)}#${service.slug}`,
                  glyph: service.glyph,
                  titre: service.name[locale],
                  phrase: service.benefit[locale],
                  etiquettes: etiquettesServices[service.slug]?.[locale] ?? [],
                })),
            }))}
          />
        </Reveal>

        {serviceGroups.map((groupe) => (
          <div key={groupe.id} className="flex flex-col gap-4 max-sm:hidden">
            <Reveal>
              <h3 className="text-[13px] font-semibold uppercase tracking-[.14em] text-coral2 rtl:text-[14px] rtl:tracking-normal">
                {groupe.name[locale]}
              </h3>
            </Reveal>
            <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {primaryServices
                .filter((service) => service.group === groupe.id)
                .map((service) => (
                  <RevealItem key={service.slug}>
                    <Link
                      href={`${href(locale, routes.services)}#${service.slug}`}
                      className="card group flex h-full flex-col gap-4 p-6 transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-coral/30 hover:bg-ink3 motion-reduce:hover:transform-none"
                    >
                      <ServiceIconBadge name={service.glyph} />
                      {/* Le bénéfice en titre, le concret dessous. */}
                      <h4 className="text-lg font-bold leading-snug text-txt">
                        {service.benefit[locale]}
                      </h4>
                      <p className="flex-1 text-sm leading-relaxed text-txt2">
                        {service.lead[locale]}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral2">
                        {t.cardCta}
                        <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                      </span>
                    </Link>
                  </RevealItem>
                ))}
            </RevealGroup>
          </div>
        ))}

        <Reveal className="flex justify-center">
          <ButtonLink
            href={href(locale, routes.services)}
            variant="secondary"
            size="lg"
          >
            {t.cta}
            <ArrowIcon className="group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </ButtonLink>
        </Reveal>
      </div>
    </Section>
  );
}
