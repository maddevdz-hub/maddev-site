'use client';

import { useEffect, useState } from 'react';

import { ongletsServices } from '@/content/accueil-telephone';
import { serviceGroups, type ServiceGroup } from '@/content/services';
import type { Locale } from '@/i18n/config';

/**
 * Barre des trois groupes de /services, collante sous l'en-tête, sur
 * téléphone seulement (sous 640 px). Chaque onglet mène à l'en-tête de son
 * groupe ; l'onglet du groupe en cours de lecture est mis en avant.
 *
 * À partir de 1024 px, c'est ServicesSubNav qui prend ce rôle ; de 640 à
 * 1023 px, rien ne change.
 */
export function OngletsGroupes({ locale }: { locale: Locale }) {
  const [actif, setActif] = useState<ServiceGroup>(serviceGroups[0].id);

  useEffect(() => {
    const blocs = serviceGroups
      .map((g) => document.getElementById(`groupe-${g.id}`))
      .filter((el): el is HTMLElement => el !== null);
    if (!blocs.length) return;
    // Le groupe actif est celui qui occupe la bande juste sous la barre.
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActif(e.target.id.replace('groupe-', '') as ServiceGroup);
        }
      },
      { rootMargin: '-130px 0px -60% 0px', threshold: 0 },
    );
    blocs.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);

  return (
    <nav
      aria-label={locale === 'ar' ? 'مجموعات الخدمات' : 'Groupes de services'}
      className="sticky top-[60px] z-30 border-b border-line bg-ink/95 px-4 py-2 backdrop-blur-xl sm:hidden"
    >
      <ul className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-ink2 p-1">
        {serviceGroups.map((g) => (
          <li key={g.id}>
            <a
              href={`#groupe-${g.id}`}
              aria-current={actif === g.id ? 'true' : undefined}
              className={[
                'flex min-h-12 items-center justify-center rounded-xl px-1.5 text-center text-[14px] font-semibold leading-tight transition-colors duration-200',
                actif === g.id ? 'bg-brand text-[#1a0c0c]' : 'text-txt2',
              ].join(' ')}
            >
              {ongletsServices[g.id][locale]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
