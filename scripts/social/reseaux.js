/* ═══════════════════════════════════════════════════════════════════════
   Les comptes de MADDEV, dessinés une fois pour les trois gabarits : les
   publications, les reels et la publicité Meta.

   Les pictogrammes sont des tracés au trait, faits ici, au corail de la
   charte : rien n'est emprunté à une banque d'images ni à un jeu d'icônes.
   Ils nomment la plateforme ; ce ne sont pas ses logos.

   Les comptes portent souvent le même nom sur les trois plateformes. Dans
   ce cas on les groupe : trois pictogrammes, puis le nom une seule fois.
   Si l'un d'eux change de nom dans data/categories.json, il prend
   automatiquement sa propre ligne — rien à retoucher ici.
   ═══════════════════════════════════════════════════════════════════════ */
let nReseau = 0;

/**
 * Un tracé au trait, dans le dégradé corail.
 *
 * Le dégradé est en userSpaceOnUse, et ce n'est pas un détail : en unités
 * de boîte englobante, un segment parfaitement horizontal ou vertical a une
 * boîte d'épaisseur nulle, le dégradé y est déclaré inutilisable, et le
 * segment ne se dessine pas du tout. C'est ce qui effaçait la barre du f et
 * les parallèles du globe. Ici le dégradé est posé sur le carré de 24, le
 * même pour tous les segments du pictogramme.
 */
function traitCorail(tracé, epaisseur, couleur) {
  const id = `r${++nReseau}`;
  // Sur la pastille corail, les pictogrammes passent en sombre : un
  // dégradé corail sur du corail ne se verrait pas.
  const encre = couleur
    ? couleur
    : `url(#${id})`;
  const def = couleur ? '' : `<defs>
      <linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">
        <stop stop-color="#ff5a5f"/><stop offset="1" stop-color="#ff8a5f"/></linearGradient></defs>`;
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${def}
    <g stroke="${encre}" stroke-width="${epaisseur || 2}"
       stroke-linecap="round" stroke-linejoin="round">${tracé}</g></svg>`;
}

const PICTO_RESEAU = {
  // Un cadre arrondi, l'objectif, le témoin : l'appareil photo.
  instagram: (c) => traitCorail(`<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/>
    <circle cx="12" cy="12" r="4.2"/><path d="M16.9 7.1h.01"/>`, 2, c),
  // La lettre f, hampe et barre. Sans cadre : à 28 px, un f dans une boîte
  // se lit « r ». Seul, il reste un f.
  facebook: (c) => traitCorail(`<path d="M15.8 4.6h-1.5a3 3 0 0 0-3 3v12.3"/>
    <path d="M8.4 11.4h6.6"/>`, 2.3, c),
  // Une croche, drapeau en haut : la note de musique.
  tiktok: (c) => traitCorail(`<path d="M14.2 4.2v10.1a3.5 3.5 0 1 1-3.5-3.5"/>
    <path d="M14.2 4.2c.5 2.6 2.3 4.2 4.8 4.5"/>`, 2, c),
  // Les parallèles et le méridien : le globe, pour le site.
  site: (c) => traitCorail(`<circle cx="12" cy="12" r="9"/><path d="M3.4 9h17.2"/>
    <path d="M3.4 15h17.2"/><ellipse cx="12" cy="12" rx="4.1" ry="9"/>`, 1.9, c),
};

/** Regroupe les comptes qui portent le même nom, dans l'ordre donné. */
function groupeComptes(reseaux) {
  const groupes = [];
  (reseaux || []).forEach((r) => {
    const dernier = groupes.find((g) => g.compte === r.compte);
    if (dernier) dernier.plateformes.push(r.plateforme);
    else groupes.push({ compte: r.compte, plateformes: [r.plateforme] });
  });
  return groupes;
}

/** Les pictogrammes d'une suite de plateformes, chacun dans sa case. */
function jeuPictos(plateformes, couleur) {
  return plateformes
    .map((p) => `<i class="ic">${(PICTO_RESEAU[p] || PICTO_RESEAU.site)(couleur)}</i>`)
    .join('');
}

/**
 * Les comptes en HTML : une ligne par nom, les pictogrammes devant.
 * `m` est le bloc « marque » de data/categories.json.
 */
function lignesComptes(m, couleur) {
  return groupeComptes(m.reseaux).map((g) => `
    <div class="compte">
      <span class="jeu">${jeuPictos(g.plateformes, couleur)}</span>
      <span class="nom">${g.compte}</span>
    </div>`).join('');
}

/** La ligne du site, au même format que celles des comptes. */
function ligneSite(m, couleur) {
  return `<div class="compte">
    <span class="jeu"><i class="ic">${PICTO_RESEAU.site(couleur)}</i></span>
    <span class="nom">${m.site}</span>
  </div>`;
}

/**
 * La pastille de l'appel : le premier compte, précédé des pictogrammes des
 * plateformes qui le partagent. Sur le corail, les pictogrammes passent au
 * sombre de la charte — un dégradé corail sur du corail ne se verrait pas.
 * `classe` est celle du gabarit appelant, qui en règle la taille.
 */
function pastilleComptes(m, classe) {
  const g = groupeComptes(m.reseaux)[0];
  return `<div class="${classe}">
    <span class="jeu">${jeuPictos(g.plateformes, '#14161c')}</span>
    <span class="nom">${g.compte}</span></div>`;
}

/** Les autres comptes, s'ils ne portent pas le nom déjà mis en pastille. */
function comptesRestants(m) {
  const premier = groupeComptes(m.reseaux)[0].compte;
  return lignesComptes({ reseaux: m.reseaux.filter((r) => r.compte !== premier) });
}
