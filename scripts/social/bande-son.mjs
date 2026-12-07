/**
 * La bande-son de la publicité « vendeurs en ligne ».
 *
 *   npm run son        # écrit assets/pub/bande-son.wav, pour l'écouter seul
 *
 * Elle est calculée ici, échantillon par échantillon : aucune musique
 * empruntée, aucune licence à vérifier, rien à déclarer à Meta. Elle se
 * refabrique à l'identique à chaque fois.
 *
 * Elle est écrite POUR ce film, pas posée dessus :
 *
 *   — 120 à la minute, donc une mesure toutes les deux secondes. Les
 *     coupes du montage tombent à 0, 3, 6, 9, 12 et 13,5 s : toutes sur une
 *     frappe. L'œil croit alors que l'image suit la musique.
 *   — une cloche marque chaque coupe, et l'harmonie change avec elle :
 *     Am, F, C, G, puis Am pour l'appel final. La résolution arrive en même
 *     temps que le lien.
 *   — un clic très court à 8,0 s, à l'instant où le doigt appuie sur
 *     « Commander ».
 *   — rien dans le grave qui écrase la voix d'un téléphone, rien de chanté :
 *     tout le message est en arabe À L'ÉCRAN, et une voix chantée tirerait
 *     l'œil hors de la lecture.
 *
 * La publicité se comprend sans le son. La musique n'ajoute pas un mot :
 * elle donne le rythme et la finition.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');

export const TEMPO = 120;                 /* à la minute */
export const TEMPS = 60 / TEMPO;          /* une noire, en secondes */

/* La suite d'accords, reprise en boucle. Les fréquences sont en hertz :
   A2 vaut 110. Am, F, C, G — une marche simple, qui n'attire pas l'oreille
   à elle et laisse lire l'arabe à l'écran. */
const CYCLE = [
  { nom: 'Am', fond: [110.00, 164.81, 261.63], cloche: 523.25, pioche: [440.00, 523.25, 659.25, 523.25] },
  { nom: 'F', fond: [87.31, 130.81, 220.00], cloche: 440.00, pioche: [349.23, 440.00, 523.25, 440.00] },
  { nom: 'C', fond: [130.81, 196.00, 329.63], cloche: 659.25, pioche: [523.25, 392.00, 659.25, 523.25] },
  { nom: 'G', fond: [98.00, 146.83, 246.94], cloche: 493.88, pioche: [392.00, 493.88, 587.33, 493.88] },
];
/* L'accord de la fin : Am ouvert, qui résout en même temps que l'appel. */
const FINALE = {
  nom: 'Am', fond: [110.00, 164.81, 329.63], cloche: 659.25, pioche: [440.00, 659.25, 880.00, 659.25],
};

/* Les croches où une note est piochée, dans une section de six temps.
   Le trou sur la 2e et la 6e croche fait respirer la phrase. */
const MOTIF = [0, 3, 4, 6, 9, 10];

/**
 * Les deux partitions du studio. Les changements d'accord tombent sur les
 * coupes du montage correspondant — c'est tout l'objet de ce fichier.
 *
 *   publicite : 15 s, coupes à 3, 6, 9, 12 s, appel final à 13,5 s, et le
 *               clic du doigt à 8,0 s.
 *   reel      : 11 s, trois temps — la question, la démonstration, l'appel.
 *               Les coupes du gabarit tombent à 3,9 et 8,2 s ; les mesures
 *               à 4 et 8 s. Un dixième de seconde d'écart ne s'entend pas,
 *               et la musique reste sur sa grille.
 */
export const PARTITIONS = {
  publicite: { duree: 15, changements: [0, 3, 6, 9, 12], montee: 13.5, clic: 8.0 },
  reel: { duree: 11, changements: [0, 4, 8], montee: null, clic: null },
};

/** Les coupes que la publicité doit respecter, pour que genere-pub vérifie. */
export const COUPES = [...PARTITIONS.publicite.changements, PARTITIONS.publicite.montee];

/** Découpe la partition en sections, chacune avec son accord. */
function sections(partition) {
  const { changements, duree } = partition;
  return changements.map((de, i) => {
    const a = changements[i + 1] ?? duree;
    const dernier = i === changements.length - 1;
    const accord = dernier ? FINALE : CYCLE[i % CYCLE.length];
    // La montée du morceau : une bande-son plate pendant quinze secondes
    // s'entend comme une boucle ; en gagnant un peu à chaque section, elle
    // accompagne la démonstration jusqu'à l'appel final.
    const arc = changements.length === 1
      ? 1
      : 0.85 + (1.2 - 0.85) * (i / (changements.length - 1));
    return { ...accord, de, a, arc };
  });
}

const TAU = Math.PI * 2;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Fondu en cosinus : ni clic au début, ni coupure à la fin. */
const adouci = (x) => 0.5 - 0.5 * Math.cos(Math.PI * borne(x));

/**
 * Une note pincée : la fondamentale et deux harmoniques, chacune avec sa
 * propre décroissance. L'harmonique s'éteint avant la fondamentale — c'est
 * ce qui fait entendre un bois plutôt qu'une sinusoïde.
 */
function pincee(bus, se, debut, freq, force, tenue) {
  const n0 = Math.round(debut * se);
  const n1 = Math.min(bus.length, n0 + Math.round((tenue + 0.5) * se));
  for (let n = Math.max(0, n0); n < n1; n += 1) {
    const t = (n - n0) / se;
    const attaque = borne(t / 0.004);
    const e1 = Math.exp(-t / tenue);
    const e2 = Math.exp(-t / (tenue * 0.45));
    const e3 = Math.exp(-t / (tenue * 0.22));
    bus[n] += force * attaque * (
      Math.sin(TAU * freq * t) * e1
      + 0.34 * Math.sin(TAU * freq * 2 * t) * e2
      + 0.11 * Math.sin(TAU * freq * 3.01 * t) * e3
    );
  }
}

/**
 * Une cloche : des partiels qui ne sont pas des multiples entiers, et qui
 * s'éteignent d'autant plus vite qu'ils sont aigus. C'est ce rapport-là qui
 * fait « cloche » et non « orgue ».
 */
function cloche(bus, se, debut, freq, force, tenue) {
  const partiels = [[1, 1, 1], [2.01, 0.46, 0.62], [2.76, 0.3, 0.42], [5.4, 0.1, 0.24]];
  const n0 = Math.round(debut * se);
  const n1 = Math.min(bus.length, n0 + Math.round((tenue + 0.6) * se));
  for (let n = Math.max(0, n0); n < n1; n += 1) {
    const t = (n - n0) / se;
    const attaque = borne(t / 0.002);
    let v = 0;
    for (const [r, a, d] of partiels) v += a * Math.sin(TAU * freq * r * t) * Math.exp(-t / (tenue * d));
    bus[n] += force * attaque * v;
  }
}

/** Le battement grave : une sinusoïde qui descend en s'éteignant. */
function battement(bus, se, debut, force) {
  const tenue = 0.2;
  const n0 = Math.round(debut * se);
  const n1 = Math.min(bus.length, n0 + Math.round(0.45 * se));
  let phase = 0;
  for (let n = Math.max(0, n0); n < n1; n += 1) {
    const t = (n - n0) / se;
    const freq = 48 + 30 * Math.exp(-t / 0.05);
    phase += (TAU * freq) / se;
    bus[n] += force * Math.sin(phase) * Math.exp(-t / tenue) * borne(t / 0.003);
  }
}

/** Un écho d'un temps, qui s'assourdit à chaque reprise : de l'air. */
function echo(bus, se, retard, renvoi, melange) {
  const d = Math.round(retard * se);
  const copie = new Float32Array(bus.length);
  let passeBas = 0;
  for (let n = d; n < bus.length; n += 1) {
    const entree = bus[n - d] + renvoi * copie[n - d];
    passeBas += (entree - passeBas) * 0.36;      /* l'écho perd ses aigus */
    copie[n] = passeBas;
  }
  for (let n = 0; n < bus.length; n += 1) bus[n] += melange * copie[n];
}

/** Compose la bande-son. Rend deux canaux de flottants entre −1 et 1. */
export function composeBandeSon({ se = 48000, partition = PARTITIONS.publicite } = {}) {
  const { duree } = partition;
  const ACCORDS = sections(partition);
  const N = Math.round(se * duree);
  const gauche = new Float32Array(N);
  const droite = new Float32Array(N);
  const melodie = new Float32Array(N);     /* ce qui part à l'écho */
  const grave = new Float32Array(N);

  // ── La nappe : deux voix légèrement désaccordées par note tenue. Le
  //    désaccord, infime, suffit à faire battre le son : sans lui, des
  //    sinusoïdes tenues sonnent comme un signal de test.
  const nappe = new Float32Array(N);
  ACCORDS.forEach((ac, i) => {
    const fonduE = 0.45;
    for (let n = 0; n < N; n += 1) {
      const t = n / se;
      if (t < ac.de - fonduE || t > ac.a + fonduE) continue;
      const ouvre = adouci((t - (ac.de - fonduE)) / fonduE);
      const ferme = i === ACCORDS.length - 1 ? 1 : 1 - adouci((t - ac.a) / fonduE);
      const e = ouvre * ferme;
      if (e <= 0) continue;
      let v = 0;
      ac.fond.forEach((f, j) => {
        const poids = j === 0 ? 1 : j === 1 ? 0.62 : 0.4;
        const vibrato = 1 + 0.0012 * Math.sin(TAU * (0.21 + j * 0.07) * t);
        v += poids * (Math.sin(TAU * f * vibrato * t) + Math.sin(TAU * f * 1.0016 * t)) * 0.5;
      });
      nappe[n] += 0.052 * e * v;
    }
  });

  // ── Les notes piochées, sur la grille des croches.
  ACCORDS.forEach((ac) => {
    const croche = TEMPS / 2;
    const slots = Math.round((ac.a - ac.de) / croche);
    let k = 0;
    for (let i = 0; i < slots; i += 1) {
      if (!MOTIF.includes(i % 12)) continue;
      const t = ac.de + i * croche;
      if (t >= duree - 0.3) break;
      const freq = ac.pioche[k % ac.pioche.length];
      // La première note de chaque section est un peu plus appuyée.
      pincee(melodie, se, t, freq, (i === 0 ? 0.088 : 0.062) * ac.arc, 0.34);
      k += 1;
    }
  });

  // ── Une cloche à chaque coupe : l'oreille entend le montage.
  ACCORDS.forEach((ac, i) => {
    cloche(melodie, se, ac.de, ac.cloche, (i === ACCORDS.length - 1 ? 0.085 : 0.062) * ac.arc, 1.05);
  });

  // ── Le battement, tous les deux temps, de bout en bout.
  for (let t = 0; t < duree - 0.4; t += TEMPS * 2) {
    const section = ACCORDS.find((a) => t >= a.de && t < a.a) ?? ACCORDS[0];
    battement(grave, se, t, (t === 0 ? 0.13 : 0.105) * section.arc);
  }

  // ── Le clic du doigt, à la seconde où il appuie sur « Commander ».
  if (partition.clic !== null) {
    pincee(melodie, se, partition.clic, 1760, 0.03, 0.035);
    pincee(melodie, se, partition.clic, 2640, 0.016, 0.028);
  }

  // ── La montée vers l'appel final : 0,6 s avant.
  if (partition.montee !== null) {
    const montee = partition.montee;
    cloche(melodie, se, montee, FINALE.cloche * 1.5, 0.05, 0.9);
    for (let n = Math.round((montee - 0.6) * se); n < Math.round(montee * se); n += 1) {
      const x = (n - (montee - 0.6) * se) / (0.6 * se);
      const freq = 330 * (1 + x * 1.1);
      melodie[n] += 0.03 * x * x * Math.sin(TAU * freq * (n / se));
    }
  }

  // ── L'air, sur la seule mélodie : la nappe et le grave restent nets.
  echo(melodie, se, TEMPS, 0.26, 0.3);

  // ── Le mélange. La nappe s'ouvre un peu en stéréo, la mélodie reste
  //    presque centrée, le grave est au centre : c'est ce qui tient sur un
  //    haut-parleur de téléphone, qui additionne les deux canaux.
  const retardStereo = Math.round(se * 0.011);
  for (let n = 0; n < N; n += 1) {
    const t = n / se;
    const ouverture = adouci(t / 0.3);
    const fin = 1 - adouci((t - (duree - 0.7)) / 0.7);
    const g = ouverture * fin;
    const nG = nappe[n];
    const nD = nappe[Math.max(0, n - retardStereo)];
    gauche[n] = g * (nG + melodie[n] * 0.96 + grave[n]);
    droite[n] = g * (nD + melodie[n] + grave[n]);
  }

  // ── Un écrêtage doux : on arrondit les crêtes au lieu de les couper.
  let crete = 0;
  for (let n = 0; n < N; n += 1) {
    gauche[n] = Math.tanh(gauche[n] * 1.25) / 1.25;
    droite[n] = Math.tanh(droite[n] * 1.25) / 1.25;
    crete = Math.max(crete, Math.abs(gauche[n]), Math.abs(droite[n]));
  }
  // ── Et une normalisation à −1,5 dB. Le niveau d'écoute définitif est
  //    posé par ffmpeg (loudnorm), au moment du montage.
  const vise = 0.84;
  if (crete > 0) {
    const k = vise / crete;
    for (let n = 0; n < N; n += 1) { gauche[n] *= k; droite[n] *= k; }
  }
  return { gauche, droite, se, duree };
}

/** Deux canaux de flottants → un fichier WAV 16 bits. */
export function wav16({ gauche, droite, se }) {
  const N = gauche.length;
  const donnees = Buffer.alloc(N * 4);
  for (let n = 0; n < N; n += 1) {
    donnees.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(gauche[n] * 32767))), n * 4);
    donnees.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(droite[n] * 32767))), n * 4 + 2);
  }
  const entete = Buffer.alloc(44);
  entete.write('RIFF', 0);
  entete.writeUInt32LE(36 + donnees.length, 4);
  entete.write('WAVE', 8);
  entete.write('fmt ', 12);
  entete.writeUInt32LE(16, 16);
  entete.writeUInt16LE(1, 20);            /* PCM */
  entete.writeUInt16LE(2, 22);            /* deux canaux */
  entete.writeUInt32LE(se, 24);
  entete.writeUInt32LE(se * 4, 28);
  entete.writeUInt16LE(4, 32);
  entete.writeUInt16LE(16, 34);
  entete.write('data', 36);
  entete.writeUInt32LE(donnees.length, 40);
  return Buffer.concat([entete, donnees]);
}

/** Écrit un fichier d'écoute et rend son chemin. */
export async function ecrisBandeSon(nom = 'publicite') {
  const son = composeBandeSon({ partition: PARTITIONS[nom] });
  const dest = path.join(RACINE, 'assets', 'pub', `bande-son-${nom}.wav`);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, wav16(son));
  return { dest, son };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  for (const nom of Object.keys(PARTITIONS)) {
    const { dest, son } = await ecrisBandeSon(nom);
    let carre = 0;
    for (let n = 0; n < son.gauche.length; n += 1) carre += son.gauche[n] ** 2 + son.droite[n] ** 2;
    const rms = Math.sqrt(carre / (son.gauche.length * 2));
    const p = PARTITIONS[nom];
    console.log(`${path.relative(RACINE, dest).padEnd(34)} ${son.duree}s · ${TEMPO} à la minute · `
      + `accords à ${p.changements.join(' · ')} s · niveau efficace `
      + `${(20 * Math.log10(rms)).toFixed(1)} dB`);
  }
}
