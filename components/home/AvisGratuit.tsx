'use client';

import { useId, useState, type FormEvent } from 'react';

import { Container } from '@/components/ui/Container';
import { site } from '@/content/site';
import type { Locale } from '@/i18n/config';

/**
 * « فحص مجاني لصفحتك / Un avis gratuit sur votre page ».
 *
 * Un champ, un bouton : à l'envoi, WhatsApp s'ouvre vers MADDEV avec le lien
 * dans le message. Aucune API, rien n'est stocké. Accepte un lien (avec ou
 * sans https://) ou un nom de compte (@…).
 *
 * Sur l'accueil (entre « Pourquoi MADDEV » et la FAQ) et en bas de /contact.
 */
const T = {
  titre: { ar: 'فحص مجاني لصفحتك', fr: 'Un avis gratuit sur votre page' },
  texte: {
    ar: 'أرسل لنا رابط صفحتك على إنستغرام أو فيسبوك أو موقعك، ونردّ عليك بثلاث ملاحظات عملية خلال 48 ساعة.',
    fr: 'Envoyez-nous le lien de votre page Instagram, Facebook ou de votre site : nous vous répondons avec trois remarques concrètes sous 48 heures.',
  },
  label: { ar: 'رابط صفحتك', fr: 'Le lien de votre page' },
  bouton: { ar: 'أرسل على واتساب', fr: 'Envoyer sur WhatsApp' },
  mention: { ar: 'مجاني ودون التزام.', fr: 'Gratuit et sans engagement.' },
  // Texte d'erreur proposé par Claude, à valider (absent de la commande).
  erreur: {
    ar: 'أدخل رابطًا (https://…) أو اسم حساب (@…).',
    fr: 'Indiquez un lien (https://…) ou un nom de compte (@…).',
  },
  message: {
    ar: 'السلام عليكم MADDEV، أريد فحصًا مجانيًا لصفحتي: {lien}',
    fr: 'Bonjour MADDEV, je voudrais un avis gratuit sur ma page : {lien}',
  },
};

/** Un lien (domaine avec un point, avec ou sans protocole) ou un @compte. */
function valide(saisie: string): boolean {
  const s = saisie.trim();
  if (/^@[\w.]{2,}$/.test(s)) return true;
  return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s);
}

export function AvisGratuit({ locale, className = '' }: { locale: Locale; className?: string }) {
  const id = useId();
  const [lien, setLien] = useState('');
  const [erreur, setErreur] = useState(false);

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!valide(lien)) {
      setErreur(true);
      return;
    }
    setErreur(false);
    const texte = T.message[locale].replace('{lien}', lien.trim());
    window.open(`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
  }

  return (
    <section className={`border-t border-line py-14 sm:py-16 ${className}`}>
      <Container>
        <div className="grid items-center gap-8 rounded-[28px] border border-line bg-ink3 p-6 sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:p-10">
          <div className="flex flex-col gap-3">
            <h2 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-bold leading-tight tracking-tight text-txt">{T.titre[locale]}</h2>
            <p className="text-[15.5px] leading-relaxed text-txt2 sm:text-base">{T.texte[locale]}</p>
          </div>
          <form onSubmit={envoyer} noValidate className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-medium text-txt">
              {T.label[locale]}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id={id}
                type="text"
                inputMode="url"
                autoComplete="url"
                dir="ltr"
                required
                value={lien}
                onChange={(e) => {
                  setLien(e.target.value);
                  if (erreur) setErreur(false);
                }}
                aria-invalid={erreur}
                aria-describedby={erreur ? `${id}-erreur` : undefined}
                placeholder="instagram.com/… · @…"
                className={`min-h-[48px] w-full flex-1 rounded-xl border bg-ink2 px-4 text-[15px] text-txt placeholder:text-txt2 focus:border-coral/50 ${erreur ? 'border-coral' : 'border-line'}`}
              />
              <button
                type="submit"
                className="min-h-[48px] shrink-0 rounded-full bg-brand px-6 text-[15px] font-semibold text-[#1a0c0c] shadow-glow-sm transition-transform hover:-translate-y-0.5"
              >
                {T.bouton[locale]}
              </button>
            </div>
            {erreur ? (
              <p id={`${id}-erreur`} role="alert" className="text-[13.5px] font-medium text-coral2">
                {T.erreur[locale]}
              </p>
            ) : null}
            <p className="text-[13px] text-txt2">{T.mention[locale]}</p>
          </form>
        </div>
      </Container>
    </section>
  );
}
