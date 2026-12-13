'use client';

import { useSearchParams } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { HoneypotField } from '@/components/ui/Honeypot';
import { primaryServices, secondaryServices, serviceGroups, showcaseUi } from '@/content/services';
import { isBudget } from '@/lib/configurator';
import {
  attendreDelaiMinimum,
  contactValide,
  LIMITES_CONTACT,
  normaliserChiffres,
} from '@/lib/contact';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries';
import { cn } from '@/lib/utils';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Champ = 'name' | 'contact' | 'message';
type MessageErreur = 'required' | 'contactInvalid' | 'tooShort';
const CHAMPS: Champ[] = ['name', 'contact', 'message'];

/**
 * Formulaire de contact.
 *
 * Soumission réelle vers /api/contact. Le champ « service » est pré-rempli
 * quand l'utilisateur arrive depuis un bouton « Demander un devis »
 * (/contact?service=boutique-en-ligne).
 *
 * La liste déroulante se construit depuis content/services.ts, la source
 * unique. Elle a compté quatre entrées pendant que /services en montrait
 * six : le visiteur ne retrouvait pas dans le formulaire le service sur
 * lequel il venait de cliquer.
 */
export function ContactForm({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.contact.form;
  const searchParams = useSearchParams();
  const preselected = searchParams.get('service') ?? '';
  // Budget déclaré au configurateur : transmis avec la demande, jamais
  // affiché ni redemandé au visiteur.
  const budgetParam = searchParams.get('budget');
  const budget = isBudget(budgetParam) ? budgetParam : undefined;

  const [status, setStatus] = useState<Status>('idle');
  /** Champ en erreur → clé du message à afficher sous le champ. */
  const [errors, setErrors] = useState<Partial<Record<Champ, MessageErreur>>>({});

  // Horodatage de l'affichage du formulaire : le serveur refuse les envois
  // en moins de trois secondes, signature d'un robot. Le formulaire attend
  // ce délai avant d'envoyer (autocomplétion du navigateur).
  const formLoadedAt = useRef(Date.now());

  /** Affiche les erreurs et place le focus sur le premier champ fautif. */
  function signaler(nextErrors: Partial<Record<Champ, MessageErreur>>) {
    setErrors(nextErrors);
    const premier = CHAMPS.find((c) => nextErrors[c]);
    if (premier) document.getElementById(premier)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const payload = {
      name: String(data.get('name') ?? '').trim(),
      // Chiffres arabes-indiens ou persans ramenés à 0-9 (clavier arabe).
      contact: normaliserChiffres(String(data.get('contact') ?? '').trim()),
      service: String(data.get('service') ?? ''),
      message: String(data.get('message') ?? '').trim(),
      budget,
      locale,
      company: String(data.get('company') ?? ''),
      formLoadedAt: formLoadedAt.current,
    };

    // Validation côté client, mêmes règles que l'API (lib/contact.ts).
    const nextErrors: Partial<Record<Champ, MessageErreur>> = {};
    if (!payload.name) nextErrors.name = 'required';
    else if (payload.name.length < LIMITES_CONTACT.name.min) nextErrors.name = 'tooShort';
    if (!payload.contact) nextErrors.contact = 'required';
    else if (!contactValide(payload.contact)) nextErrors.contact = 'contactInvalid';
    if (!payload.message) nextErrors.message = 'required';
    else if (payload.message.length < LIMITES_CONTACT.message.min) nextErrors.message = 'tooShort';
    signaler(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('sending');
    try {
      await attendreDelaiMinimum(formLoadedAt.current);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const reponse = (await res.json().catch(() => null)) as {
        delivered?: boolean;
        error?: string;
        fields?: string[];
      } | null;
      // Le serveur désigne un champ : on le marque au lieu d'un échec générique.
      if (res.status === 400 && reponse?.error === 'invalid_fields' && reponse.fields?.length) {
        const serveur: Partial<Record<Champ, MessageErreur>> = {};
        for (const f of reponse.fields) {
          if (f === 'contact') serveur.contact = 'contactInvalid';
          else if (f === 'name' || f === 'message') serveur[f] = 'tooShort';
        }
        setStatus('idle');
        signaler(serveur);
        return;
      }
      // « Envoyé » seulement si l'email est réellement parti.
      if (!res.ok || reponse?.delivered !== true) {
        throw new Error(`Réponse ${res.status}`);
      }
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="card flex flex-col items-start gap-4 p-8" role="status">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-coral/25 bg-brand-soft">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ff8a5f"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-6 w-6"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="text-xl font-bold text-txt">{t.successTitle}</h2>
        <p className="text-[15px] leading-relaxed text-txt2">{t.successText}</p>
        <Button
          variant="secondary"
          type="button"
          onClick={() => setStatus('idle')}
        >
          {t.sendAnother}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="card relative flex flex-col gap-5 p-6 sm:p-8"
    >
      <HoneypotField locale={locale} />

      <Field
        id="name"
        label={t.name}
        placeholder={t.namePlaceholder}
        required
        autoComplete="name"
        errorText={errors.name ? t[errors.name] : undefined}
      />

      <Field
        id="contact"
        label={t.contact}
        placeholder={t.contactPlaceholder}
        required
        errorText={errors.contact ? t[errors.contact] : undefined}
        /* Numéros et adresses email s'écrivent de gauche à droite,
           y compris dans une page arabe. */
        dir="ltr"
      />

      <div className="flex flex-col gap-2">
        <label htmlFor="service" className="text-sm font-medium text-txt">
          {t.service}
        </label>
        <div className="relative">
          <select
            id="service"
            name="service"
            defaultValue={preselected}
            className="w-full appearance-none rounded-xl border border-line bg-ink2 px-4 py-3 pe-10 text-base text-txt sm:text-[15px] transition-colors focus:border-coral/50"
          >
            <option value="">{t.servicePlaceholder}</option>
            {/* Dans l'ordre de /services : les trois groupes, puis les secondaires. */}
            {serviceGroups.map((groupe) => (
              <optgroup key={groupe.id} label={groupe.name[locale]}>
                {primaryServices
                  .filter((service) => service.group === groupe.id)
                  .map((service) => (
                    <option key={service.slug} value={service.slug}>
                      {service.name[locale]}
                    </option>
                  ))}
              </optgroup>
            ))}
            <optgroup label={showcaseUi.alsoKicker[locale]}>
              {secondaryServices.map((service) => (
                <option key={service.slug} value={service.slug}>
                  {service.name[locale]}
                </option>
              ))}
            </optgroup>
            <option value="autre">{t.serviceOther}</option>
          </select>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-txt2"
          >
            <path d="m6 9.5 6 6 6-6" />
          </svg>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-sm font-medium text-txt">
          {t.message}
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder={t.messagePlaceholder}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? 'message-error' : undefined}
          className={cn(
            'w-full resize-y rounded-xl border bg-ink2 px-4 py-3 text-base text-txt sm:text-[15px] placeholder:text-txt2 transition-colors focus:border-coral/50',
            errors.message ? 'border-coral' : 'border-line',
          )}
        />
        {errors.message ? (
          <p id="message-error" className="text-[13px] font-medium text-coral">
            {t[errors.message]}
          </p>
        ) : null}
      </div>

      {status === 'error' ? (
        <div
          role="alert"
          className="rounded-xl border border-coral/40 bg-coral/10 p-4"
        >
          <p className="text-sm font-semibold text-txt">{t.errorTitle}</p>
          <p className="mt-1 text-sm text-txt2">{t.errorText}</p>
        </div>
      ) : null}

      <Button type="submit" size="lg" disabled={status === 'sending'}>
        {status === 'sending' ? t.sending : t.submit}
      </Button>

      {/*
        La seule réassurance qui manque à la page : le délai de réponse est
        déjà dans l'introduction, le mois de corrections dans la FAQ en bas.
      */}
      <p className="text-sm leading-relaxed text-txt2">{t.ownershipNote}</p>
    </form>
  );
}

/** Champ texte à une ligne, avec libellé lié et message d'erreur accessible. */
function Field({
  id,
  label,
  placeholder,
  required,
  errorText,
  dir,
  autoComplete,
}: {
  id: string;
  label: string;
  placeholder: string;
  required?: boolean;
  /** Message d'erreur : présent = champ en erreur. */
  errorText?: string;
  dir?: 'ltr' | 'rtl';
  autoComplete?: string;
}) {
  const invalid = Boolean(errorText);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-txt">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        dir={dir}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(
          // 16 px sur téléphone : en dessous, iOS zoome sur le champ au focus.
          'w-full rounded-xl border bg-ink2 px-4 py-3 text-base text-txt placeholder:text-txt2 transition-colors focus:border-coral/50 sm:text-[15px]',
          invalid ? 'border-coral' : 'border-line',
        )}
      />
      {invalid ? (
        <p id={`${id}-error`} className="text-[13px] font-medium text-coral">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}
