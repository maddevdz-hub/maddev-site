import { NextResponse } from 'next/server';
import { services } from '@/content/services';
import { site } from '@/content/site';
import { budgetLabels, isBudget } from '@/lib/configurator';
import { contactValide, DELAI_MINIMUM_MS, estEmail, LIMITES_CONTACT, normaliserChiffres } from '@/lib/contact';

export const runtime = 'nodejs';
/** Jamais mis en cache : chaque envoi doit atteindre le serveur. */
export const dynamic = 'force-dynamic';

type Payload = {
  name?: string;
  contact?: string;
  service?: string;
  message?: string;
  locale?: string;
  source?: string;
  recommendation?: string;
  budget?: string;
  /** Champ piège : invisible pour un humain, rempli par les robots. */
  company?: string;
  /** Horodatage de l'affichage du formulaire, posé côté client. */
  formLoadedAt?: number;
};

// ---------------------------------------------------------------------------
// Limitation de débit
// ---------------------------------------------------------------------------

const RATE_LIMIT = 3;
const WINDOW_MS = 10 * 60 * 1000;

/**
 * Compteur en mémoire, par IP.
 *
 * ⚠️ Limite connue : sur un hébergement sans état (Vercel), chaque instance
 * a sa propre mémoire et le compteur repart à zéro après une mise en veille.
 * C'est un garde-fou contre les envois répétés, pas une protection contre
 * une attaque distribuée. Pour cela il faudrait un stockage partagé
 * (Upstash Redis, Vercel KV).
 */
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return request.headers.get('x-real-ip')?.trim() || 'inconnue';
}

/** Retourne le nombre de secondes à attendre, ou 0 si la requête passe. */
function rateLimit(ip: string): number {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    const oldest = Math.min(...recent);
    return Math.ceil((WINDOW_MS - (now - oldest)) / 1000);
  }

  recent.push(now);
  hits.set(ip, recent);

  // Évite que la table grossisse indéfiniment sur un serveur de longue durée.
  if (hits.size > 5000) {
    Array.from(hits.entries()).forEach(([key, times]) => {
      if (times.every((t: number) => now - t >= WINDOW_MS)) hits.delete(key);
    });
  }

  return 0;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const LIMITS = LIMITES_CONTACT;

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  // Supprime les caractères de contrôle, qui n'ont rien à faire dans un
  // champ de formulaire et servent à casser les en-têtes d'email.
  return value
    .replace(new RegExp("[\\u0000-\\u001F\\u007F]", "g"), " ")
    .trim()
    .slice(0, max);
}

function withinRange(value: string, range: { min: number; max: number }) {
  return value.length >= range.min && value.length <= range.max;
}

// ---------------------------------------------------------------------------

export async function POST(request: Request) {
  const ip = clientIp(request);

  const retryAfter = rateLimit(ip);
  if (retryAfter > 0) {
    console.warn('[contact] refus : rate_limited');
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  let payload: Payload;
  try {
    payload = await request.json();
  } catch {
    console.warn('[contact] refus : invalid_json');
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  // 1. Champ piège. Un humain ne le voit pas, donc ne le remplit jamais.
  //    On répond 200 sans rien envoyer : inutile d'apprendre au robot
  //    qu'il a été repéré.
  if (typeof payload.company === 'string' && payload.company.trim() !== '') {
    return NextResponse.json({ ok: true, delivered: false });
  }

  // 2. Délai de remplissage. Le compteur part de l'affichage du formulaire,
  //    pas de la première frappe : un humain qui lit la page dépasse
  //    largement trois secondes.
  const loadedAt = payload.formLoadedAt;
  if (typeof loadedAt === 'number' && Number.isFinite(loadedAt)) {
    const elapsed = Date.now() - loadedAt;
    // Un écart négatif ou délirant vient d'une horloge client décalée :
    // on ne pénalise pas le visiteur pour ça.
    if (elapsed >= 0 && elapsed < DELAI_MINIMUM_MS) {
      console.warn('[contact] refus : too_fast', { elapsed });
      return NextResponse.json({ error: 'too_fast' }, { status: 400 });
    }
  }

  // 3. Validation stricte.
  const name = clean(payload.name, LIMITS.name.max);
  const contact = normaliserChiffres(clean(payload.contact, LIMITS.contact.max));
  const message = clean(payload.message, LIMITS.message.max);
  const locale = payload.locale === 'fr' ? 'fr' : 'ar';
  const fromConfigurator = payload.source === 'configurator';

  const errors: string[] = [];
  if (!withinRange(name, LIMITS.name)) errors.push('name');
  if (!withinRange(contact, LIMITS.contact) || !contactValide(contact)) {
    errors.push('contact');
  }
  // Le configurateur est une capture douce : nom et contact suffisent.
  if (!fromConfigurator && !withinRange(message, LIMITS.message)) {
    errors.push('message');
  }

  if (errors.length > 0) {
    // Ni valeur ni donnée personnelle dans le journal : le code et les champs.
    console.warn('[contact] refus : invalid_fields', errors.join(','));
    return NextResponse.json(
      { error: 'invalid_fields', fields: errors },
      { status: 400 },
    );
  }

  /*
   * Le service demandé.
   *
   * Un identifiant connu donne son nom. « autre » est un choix volontaire du
   * formulaire. Tout le reste part TEL QUEL dans l'email.
   *
   * Cette ligne écrivait « Non précisé » dès qu'un identifiant ne figurait
   * pas dans la liste — et c'est arrivé pendant des semaines, le temps que
   * /services et le formulaire parlent de la même offre. La seule trace de
   * ce que le visiteur avait demandé était effacée à la dernière étape.
   *
   * Une information douteuse se recoupe en rappelant le prospect ; une
   * information perdue ne revient pas. On la nettoie de ses caractères de
   * contrôle — elle finit dans un objet d'email — et on la marque comme non
   * reconnue, pour que personne ne la prenne pour un service du catalogue.
   */
  const serviceConnu = services.find((s) => s.slug === payload.service)?.name.fr;
  const serviceBrut = clean(payload.service, 60);
  const service =
    serviceConnu ??
    (payload.service === 'autre'
      ? 'Autre / non défini'
        : serviceBrut
          ? `« ${serviceBrut} » (non reconnu)`
          : 'Non précisé');

  const budget = isBudget(payload.budget)
    ? budgetLabels[payload.budget]
    : 'Non renseigné';

  const origin = fromConfigurator ? 'Configurateur' : 'Formulaire de contact';
  const subject = fromConfigurator
    ? `MADDEV — lead configurateur : ${service}`
    : `MADDEV — nouvelle demande : ${service}`;

  const body = [
    `Origine  : ${origin}`,
    `Nom      : ${name}`,
    `Contact  : ${contact}`,
    `Service  : ${service}`,
    `Budget   : ${budget}`,
    `Langue   : ${locale}`,
    ...(fromConfigurator
      ? [
          `Reco     : ${clean(payload.recommendation, 120) || service}`,
          '',
          'Ce visiteur a terminé le configurateur et demande le détail de sa recommandation.',
        ]
      : ['', 'Message :', message]),
  ].join('\n');

  const apiKey = process.env.RESEND_API_KEY;
  // `||` et non `??` : une variable déclarée vide dans l'hébergeur vaut "",
  // et "" n'est pas une adresse.
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || 'MADDEV <onboarding@resend.dev>';

  /*
   * Sans clé, l'email ne peut pas partir : on le DIT. Répondre « ok » ici
   * affichait « Message reçu » au visiteur alors que sa demande n'existait
   * que dans les journaux du serveur. Le contenu reste journalisé pour
   * qu'aucune demande ne soit perdue pendant la mise en place.
   */
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY absent — demande NON envoyée\n' + body);
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text: body,
        // Réponse directe au prospect quand il a laissé un email.
        reply_to: estEmail(contact) ? contact : undefined,
      }),
    });

    if (!res.ok) {
      console.error('[contact] Resend a répondu', res.status, await res.text());
      return NextResponse.json({ error: 'send_failed' }, { status: 502 });
    }

    return NextResponse.json({ ok: true, delivered: true });
  } catch (error) {
    console.error('[contact] envoi impossible', error);
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
}
