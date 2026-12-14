import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Container } from '@/components/ui/Container';
import { confidentialite as c } from '@/content/confidentialite';
import { isLocale, type Locale } from '@/i18n/config';
import { openGraph } from '@/lib/metadata';

/**
 * Confidentialité : texte factuel, d'après le code (voir content/confidentialite.ts).
 * Page indexable, présente dans le sitemap avec ses alternates hreflang.
 */
export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const params = await paramsPromise;
  if (!isLocale(params.locale)) return {};
  const locale = params.locale;
  return {
    title: c.meta.titre[locale],
    description: c.meta.description[locale],
    alternates: {
      canonical: `/${locale}/confidentialite`,
      languages: { ar: '/ar/confidentialite', fr: '/fr/confidentialite' },
    },
    openGraph: openGraph({
      locale,
      title: c.meta.titre[locale],
      description: c.meta.description[locale],
      path: '/confidentialite',
    }),
  };
}

export default async function ConfidentialitePage({
  params: paramsPromise,
}: {
  params: Promise<{ locale: string }>;
}) {
  const params = await paramsPromise;
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <Container>
        <article className="mx-auto flex max-w-2xl flex-col gap-10">
          <header className="flex flex-col gap-4">
            <h1 className="text-[clamp(2.1rem,6vw,3.2rem)] font-bold leading-[1.12] tracking-tight text-txt">
              {c.titre[locale]}
            </h1>
            <p className="text-sm text-txt2">{c.miseAJour[locale]}</p>
            <p className="text-[16.5px] leading-relaxed text-txt2 sm:text-lg">{c.intro[locale]}</p>
          </header>

          {c.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titre`} className="flex flex-col gap-3 border-t border-line pt-8">
              <h2 id={`${s.id}-titre`} className="text-xl font-bold text-txt sm:text-2xl">
                {s.titre[locale]}
              </h2>
              <p className="text-[15.5px] leading-[1.8] text-txt2 sm:text-base">{s.texte[locale]}</p>
            </section>
          ))}
        </article>
      </Container>
    </section>
  );
}
