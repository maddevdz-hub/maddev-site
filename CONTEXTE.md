# MADDEV — contexte du projet

Ce fichier existe pour qu'une session repartant de zéro puisse reprendre le
projet sans rien perdre. Il décrit ce qui a été **décidé**, et pourquoi.
Le code dit *comment* ; ce fichier dit *pourquoi*.

---

## 1. Positionnement

**La promesse, en une phrase :** des sites qui rapportent des commandes.
En arabe : **مواقع تجلب الطلبات**

Ce n'est pas un slogan décoratif. Elle est reprise **mot pour mot** dans le
`<title>` de l'accueil, dans le `h1` de la page et sur l'image de partage.
Ces trois endroits doivent toujours dire la même chose : un visiteur qui lit
un titre sur Google puis un autre sur la page ne sait plus à qui il parle.

### La règle de fond : vendre le résultat, pas le catalogue

Le site dit ce que le client **obtient**, jamais ce qu'on **fabrique**.
Chaque titre de section répond à « qu'est-ce que j'y gagne ? », jamais à
« qu'est-ce que vous faites ? ».

| ❌ Catalogue | ✅ Résultat |
| --- | --- |
| Site vitrine | Vos clients vous trouvent |
| Boutique e-commerce | La commande arrive complète |
| Application web | Vous pilotez tout vous-même |
| Publicité | On amène les clients jusqu'à vous |
| Quatre façons de faire grandir votre activité | Ce que vous y gagnez |
| Ce qui nous rend différents | Ce que vous n'aurez pas ailleurs |

Techniquement, deux champs dans `content/services.ts` :

- `benefit` — le titre affiché au client (le gain) ;
- `name` — l'étiquette courte, réservée à la navigation, au menu déroulant du
  formulaire, aux données structurées et au résultat du configurateur, là où
  il faut un nom et non une phrase.

Ne jamais afficher `name` comme titre de section.

### Ce qui nous distingue

Trois arguments, à rendre explicites et non devinables :

1. **Aucun template.** Chaque site est dessiné pour la marque du client.
2. **Vous validez avant qu'on code.** La maquette d'abord, aucune ligne de
   code avant accord.
3. **Une propriété, pas un abonnement.** Code, domaine et accès transférés au
   nom du client à la livraison.

---

## 2. Ton d'écriture

### Français

Une idée par phrase. Le concret bat l'adjectif.

- ❌ « une expérience utilisateur optimale »
- ✅ « votre client trouve le produit en deux clics »

**Bannis du site entier :** solutions digitales · innovant · sur-mesure
premium · excellence · passionné · transformer votre business · à l'ère du
digital · notre équipe d'experts · clé en main.

**Exception unique (2 décembre 2026, à la demande du propriétaire).**
« عالمك الرقمي / univers numérique » est autorisé dans le titre du hero de
l'accueil, et seulement là. Depuis le 5 décembre 2026, le titre est en
deux parties : « De votre idée à » / « من فكرتك إلى » (`home.hero.titleLine1`),
puis « votre univers numérique. » / « عالمك الرقمي. »
(`home.hero.titleAccent`, la ligne en couleur). L'exception vaut pour
`titleAccent` seulement. Tout le reste de la liste reste interdit partout : « digital »,
« studio digital », « solutions digitales », « à l'ère du digital », etc.
La suite de tests (`npm run test:site`) applique la même exception, limitée
à ce titre.

Bannis aussi : *équipe passionnée*, *depuis des années*, et tout superlatif
non mesurable.

### Arabe

**Arabe standard moderne** partout où il reste de l'arabe, c'est-à-dire sur
le site MADDEV lui-même. Décidé en septembre 2026, après trois bascules.
Les démonstrations, elles, sont passées en français seul et ne sont plus
concernées (§11).

On écrit `ماذا`, `لماذا`, `كيف`, `متى`, `الذي`, `التي`, `يمكنك`, `تُقدَّم` ;
on évite le parlé algérien : `شنو`, `واش`, `علاش`, `كيفاش`, `إمتى`, `شحال`,
`كلش`, `راك`, `اللي`, `ما ...ش`, `بزاف`, `دروك`, `بصح`.

> **État au 11 novembre 2026 : conforme.** Les 8 pages du site
> (`content/`, `messages/ar.json`) ont été converties d'un bloc en standard
> moderne (101 chaînes de `ar.json` plus le contenu de `content/*.ts`), puis
> vérifiées par script. Les démonstrations n'ont plus d'arabe (§11).
>
> Le script de contrôle cherche des **mots entiers**, pas des sous-chaînes :
> sinon `بوراك`, `التيليفون` et `إمتى` déclenchent de faux positifs. Il vérifie
> aussi la ponctuation (virgule arabe `،`, point-virgule `؛`, point
> d'interrogation `؟`), l'absence de tatwil et celle des chiffres arabo-indiens.

> **Historique.** La règle a changé quatre fois : parlé → standard → parlé →
> standard (cinquième état : la conversion du site, faite). Chaque bascule coûte une soixantaine de remplacements sur six
> fichiers. **Ne pas la rouvrir sans décision écrite**, et si elle est
> rouverte, convertir d'un bloc plutôt que page par page — c'est le mélange
> des registres qui fait paraître un site assemblé, pas le registre choisi.

### Contrôle du registre

    node -e "const fs=require('fs');const d=['شنو','واش','علاش','كيفاش','إمتى','شحال','كلش','اللي','بزاف','دروك'];for(const f of ['content/demos/menu.ts']){fs.readFileSync(f,'utf8').split('
').forEach((l,i)=>{const h=d.filter(m=>l.includes(m));if(h.length)console.log(f+':'+(i+1)+' '+h)})}"

Attention aux faux positifs : `بوراك` contient `راك`, `التيليفون` contient
`التي`, `إمتى` contient `متى`.

### Ce qui ne doit jamais apparaître

- **Aucun prix.** Ni fourchette, ni « à partir de », ni ordre de grandeur.
- **Aucun argument bilingue.**
- Aucune donnée inventée : pas de client fictif, de témoignage, de
  statistique non mesurée, de logo de partenaire, de chiffre de performance
  non constaté.

  **Amendement (septembre 2026).** Les démonstrations font exception, sous
  une condition qui ne se négocie pas : elles portent en permanence la bande
  qui les identifie comme fictives (voir §10). Un projet fictif *signalé*
  n'est pas une fausse référence ; c'est un échantillon. Sans la bande, la
  règle initiale s'applique de nouveau et la page doit être retirée.

---

## 3. Identité visuelle

### Couleurs — `tailwind.config.ts`

| Token | Valeur | Usage |
| --- | --- | --- |
| `ink` | `#0e0f14` | Fond principal |
| `ink2` | `#14161c` | Sections alternées |
| `ink3` | `#1c1f28` | Cartes |
| `line` | `rgba(255,255,255,.08)` | Bordures |
| `line2` | `rgba(255,255,255,.14)` | Bordures accentuées |
| `coral` | `#ff5a5f` | Accent principal |
| `coral2` | `#ff8a5f` | Accent secondaire |
| `txt` | `#f4f2ef` | Texte principal |
| `txt2` | `#a8a4ad` | Texte secondaire |
| `bg-brand` | `linear-gradient(120deg,#ff5a5f,#ff8a5f)` | Dégradé signature — **réservé**, voir ci-dessous |

**Un seul accent par écran.** Le dégradé n'apparaît qu'à deux endroits : le
titre de tête de page (`.text-gradient`, sur le `h1`) et le bouton principal
(`Button` variante `primary`). Tout le reste est en corail plat : titres de
section (`text-coral`), bascule de langue, barre du quiz, pastilles, fonds
teintés (`bg-brand-soft`, un seul ton malgré son nom). Ne pas réintroduire
`bg-brand` ailleurs.

**Accessibilité tactile et clavier.** Aucune cible sous 44 px et un contour
de focus visible sur tout élément interactif (règle globale `:focus-visible`
de `globals.css`), mesurés par script sur les 14 pages du site et les 2 démos
à 390 px, menu mobile ouvert compris.

**Blocs de `/services`.** L'image passe en premier sur mobile ; le bouton
principal y prend toute la largeur et « Demander un devis » reste un lien
souligné, centré dessous. L'écart image-texte reste nettement plus petit que
l'écart entre deux blocs.

**Il n'y a volontairement pas de troisième niveau de gris.** Un ancien token
`txt3` (`#6a6874`) donnait 3,5:1 sur `ink`, sous le seuil AA de 4,5:1. Il a
été **retiré de la palette** plutôt que documenté comme « à éviter » : un
token qui existe finit toujours par être utilisé. Tout texte s'écrit en
`txt2` (7,9:1) ou `txt` (17:1) ; la hiérarchie passe par la taille et la
graisse, jamais par le contraste.

### Typographies

| Écriture | Titres | Corps |
| --- | --- | --- |
| Latin | Space Grotesk (500, 700) | Outfit (400–700) |
| Arabe | Cairo (700, 900) | Tajawal (400–800) |

Les quatre familles sont montées en variables CSS sur `<html>` ;
`app/globals.css` choisit la paire selon `html[lang]`. Aucun composant n'a
connaissance de la langue.

### Logo

Le symbole est **deux « D » qui se chevauchent**, en deux aplats : `#ff5a5f`
devant, `#ff8a5f` derrière, **sans dégradé**. Le D de derrière porte une
réserve autour de celui de devant.

Source unique : **`public/logo/maddev-mark.svg`** (dossier en minuscules : git
et Linux distinguent la casse, Windows non). `npm run logo` en dérive tout :
`components/brand/dd-paths.ts` (lu par `DDMark.tsx`, `DDPattern.tsx` et
l'image de partage), `app/icon.svg`, `app/apple-icon.png`, `public/icons/*.png`
et `public/maddev-*.svg`. Ne jamais retoucher un fichier dérivé à la main.

- Le mot-symbole « MADDEV » est rendu en **HTML**, pas dans le SVG, pour
  garantir la police du site.
- Le conteneur du lockup porte **`dir="ltr"`**, toujours. Voir §6.
- Fond sombre : `maddev-logo-dark.svg` (texte clair). Fond clair :
  `maddev-logo-light.svg` (texte sombre). Le site lui-même n'a qu'un thème,
  sombre.
- `maddev-brand/` n'est pas la source (visuels de réseaux sociaux, ignoré par
  git).

---

## 4. Structure du site

Huit pages, servies en arabe et en français sous un préfixe de langue
(`/ar/...`, `/fr/...`). L'arabe est la langue par défaut.

| Route | Contenu | État |
| --- | --- | --- |
| `/` | Hero, réassurance, 4 services, réalisation vedette, 3 piliers, FAQ, CTA | terminé |
| `/services` | 6 blocs (image dominante) + carte invitation, CTA | terminé |
| ~~`/realisations`~~ | **supprimée** en septembre 2026 — redirige en 301 vers `/services` | — |
| `/process` | 5 étapes, timeline verticale | terminé |
| `/a-propos` | Qui je suis, pourquoi MADDEV, comment je travaille | photo manquante |
| `/site-ou-facebook` | Comparatif 6 critères + « quand Facebook suffit » | terminé |
| `/contact` | Formulaire, coordonnées, FAQ | terminé |
| `/quiz` | Configurateur 4 questions + résultat | terminé |
| `/demo/menu` | Démonstration Café Zitouna (hors chrome MADDEV) | terminée |
| `/demo/rendezvous` | Démonstration Clinique Dentaire El Yasmine (projet fictif) | terminée |

Plus : `sitemap.xml` (16 URL avec hreflang), `robots.txt`,
`manifest.webmanifest`, image Open Graph 1200×630 générée à la volée, 404 et
écran d'erreur bilingues.

### Où vit le contenu

| Fichier | Contient |
| --- | --- |
| `content/services.ts` | **Source unique des 8 services** (6 principaux, 2 secondaires) : `benefit`, `name`, `lead`, `points`, délai, visuel, démo ou client réel. Lue par `/services`, l'accueil, le formulaire, le configurateur, le JSON-LD et l'API de contact. Exporte aussi `showcaseUi` (libellés des blocs, dont « Demander un devis ») |
| `content/projects.ts` | Réalisations : titre, type, résultat, chiffres **mesurés**, lien |
| `content/process.ts` | Les 5 étapes |
| `content/about.ts` | Page « qui sommes-nous », photo, identité facultative |
| `content/faq.ts` | Les 7 objections réelles |
| `content/comparison.ts` | Comparatif Facebook + bloc « quand Facebook suffit » |
| `content/site.ts` | **Coordonnées** : WhatsApp, email, URL |
| `lib/configurator.ts` | Questions du quiz + règle de recommandation |
| `messages/{ar,fr}.json` | Chrome d'interface, navigation, métadonnées SEO |

Le texte bilingue vit **en place** dans `content/`, sous la forme
`{ fr: '…', ar: '…' }`. Seul le chrome d'interface est dans `messages/`.

### Coordonnées réelles

    WhatsApp   213551584581   (affiché : +213 551 58 45 81)
    Email      maddev.dz@gmail.com
    Domaine    https://maddev.dev

---

## 5. Décisions et leur raison

### Aucun prix n'est affiché

Annoncer une fourchette avant d'avoir compris le périmètre revient soit à
s'engager sur un montant qu'on ne tiendra pas, soit à faire fuir un prospect
que le projet aurait intéressé. Une grille tarifaire inventée a existé dans
`lib/configurator.ts` ; elle a été **supprimée**.

La question budget du configurateur qualifie sans chiffrer : la tranche
déclarée part **dans le message qui nous est adressé** (via l'URL
`/contact?service=…&budget=…` ou la charge utile du lead) et n'est **jamais**
réaffichée au visiteur. L'écran de résultat promet une réponse chiffrée sous
24 h, produite par un humain.

### Une seule réalisation, réelle

Trois projets figuraient sur le site : deux ont été supprimés parce que l'un
n'avait pas été livré et l'autre était interne. Les présenter comme des
réalisations clients était un mensonge que la première question précise d'un
prospect aurait défait.

Il reste **un** projet vérifiable : un showroom de meubles à Bordj Bou
Arréridj, en ligne, avec ses chiffres mesurés (67 pages, Lighthouse 94–99).
Le nom du client n'est pas publié.

**Aucun mockup dessiné.** Les six reconstitutions d'interface en CSS — avec
faux prix « 24 500 DA » et fausses statistiques — ont été supprimées. Une
agence qui dessine de faux écrans se trahit immédiatement. Tant qu'une
capture réelle n'existe pas, on affiche un cadre navigateur neutre portant
l'URL réelle du projet, ou un visuel de marque.

### URBEX : l'exemple du menu QR, pas un client (novembre 2026)

URBEX Food & Snacks (Bordj Bou Arréridj) a donné son **accord écrit** pour
publier la proposition que nous lui avons conçue. Décision : **pas de page
séparée** « étude de cas » (commencée puis annulée par revert) ; URBEX est
**l'exemple du bloc du service « Menu QR »** de /services, à la place de
Café Zitouna, avec la même présentation (trois téléphones et légendes
numérotées) : l'autocollant QR de la table 1, le menu aux prix sauce rouge /
sauce blanche, le message WhatsApp prêt à partir. Images :
`npm run exemple:urbex` (captures 390 px de `../urbex-proposition`, WebP).

Sous les téléphones, la seule mention autorisée :

- FR : « Exemple réel : URBEX, Bordj Bou Arréridj »
- AR : « مثال حقيقي: URBEX، برج بوعريريج »

La mention de l'accord du gérant (« avec l'accord du gérant » /
« بموافقة صاحب المطعم ») **n'est plus affichée nulle part**, à la demande du
propriétaire (novembre 2026). L'accord écrit existe toujours ; il n'est
simplement plus cité sur le site.

Jamais « client », « réalisation » ni « référence » tant que le gérant n'a
pas mis le projet en ligne et que ce n'est pas dit explicitement. Aucune
statistique de résultat (commandes, chiffre d'affaires) : le projet n'est pas
en ligne chez eux. Le bloc porte l'identité MADDEV ; seules les captures
montrent celle d'URBEX.

La démo **Café Zitouna** (`/demo/menu`) reste en ligne à son adresse ; elle
n'est simplement plus l'exemple de ce bloc.

### Le bilinguisme n'est jamais un argument

C'est le minimum, pas un avantage. En faire un argument nous rabaisse. Le
visiteur constate la version arabe en un clic ; il n'a pas besoin qu'on la
lui vende.

Treize mentions commerciales ont été supprimées : sous-titre du hero,
mini-statistique « AR · FR », point de réassurance « Bilingue natif », pilier
« Le bilingue, c'est notre métier », livrables de trois services, page
Méthode, statistique du projet, FAQ, page « qui sommes-nous », page Contact,
image de partage.

Les clés JSON ont été renommées en conséquence (`bilingual` → `response`,
`ownership`, `validation`) : une clé nommée `bilingual` contenant « Le site
est à vous » piège le prochain éditeur.

Le code technique du RTL (`dir`, type `Bilingual`, miroirs de flèches) n'est
pas concerné.

### Aucune donnée personnelle inventée

La page « qui sommes-nous » ne contient ni nom, ni ville, ni diplôme, ni
nombre d'années. Tout y est soit vérifiable, soit un engagement tenu. Les
champs `about.identity.name` et `about.photo` sont volontairement vides et
disparaissent de l'affichage tant qu'ils ne sont pas renseignés.

### Répéter une idée n'est pas toujours une faute

Deux règles distinctes, à ne pas confondre :

**Dans un même bloc argumentaire, on ne répète pas.** Le pilier « Pas de
jargon, pas de surprise » disait « un délai annoncé » alors que la
statistique du hero annonce déjà « 24 h » et que la barre de réassurance dit
« délais annoncés et tenus » ; il disait aussi « un interlocuteur unique »
quand « Contact direct » dit déjà « vous parlez au développeur ». Il a été
recentré sur le prix, seul angle que rien d'autre n'aborde.

**Entre une affirmation et une réponse à objection, on répète volontairement.**
La FAQ de l'accueil reprend « le site m'appartient » et « vous validez la
maquette », déjà posés plus haut. Ce n'est pas une redite : l'idée est
d'abord affirmée comme promesse, puis reprise quand le visiteur la met en
doute. Ce sont deux moments différents dans sa tête. **À conserver.**

### Sécurité du formulaire

Quatre couches, toutes côté serveur : champ piège invisible, rejet des envois
en moins de 3 s, limitation à 3 requêtes par IP sur 10 minutes, validation
stricte (longueurs, format email ou téléphone, caractères de contrôle
retirés, slugs vérifiés).

⚠️ Le compteur de débit vit **en mémoire**. Sur Vercel, chaque instance a le
sien et il repart à zéro après mise en veille. C'est un garde-fou contre les
envois répétés, pas contre une attaque distribuée. Vercel KV corrigerait cela
en une vingtaine de lignes.

---

### La bande de l'accueil : des services, pas des activités (décembre 2026)

Sous les quatre promesses, la bande défilante dit **ce que nous faisons**
(les services), et non plus avec qui nous travaillons : à la demande du
propriétaire, le 2 décembre 2026. Plus de préfixe (« نعمل مع / Nous
travaillons avec » supprimé). Dix services, dans l'ordre fixé dans
`content/bande-services.ts`, chacun lié à `/{langue}/services#{slug}`.
Grands (20 px sur téléphone, 24 px sur ordinateur, police des titres,
graisse 600), séparés par un losange corail. Défilement 40 s dans le sens
de lecture, pause au survol, au focus et hors écran ; mouvement réduit :
liste immobile, centrée, sans séparateur orphelin. La copie de la boucle
est `aria-hidden` et hors tabulation : chaque service n'est lu et tabulé
qu'une fois.

---

### Le marketing vit hors de ce dépôt (décembre 2026)

**Tout le marketing (posts, reels, pub, scripts de génération) vit dans
Desktop\maddev-marketing. Jamais dans ce dépôt.**

Ce dépôt ne contient que le site. Le marketing y était arrivé (`posts/`,
`scripts/social`, `assets/`, `data/`, dix scripts npm, `@fontsource` et
`ffmpeg-static`) : aucune page n'en dépendait, mais Vercel installait
ffmpeg à chaque build. Il a été déplacé le 13 décembre 2026 dans
`Desktop\maddev-marketing`, qui a son propre `package.json` et son propre
dépôt git, sans lien avec Vercel. Les quatre dossiers sont dans le
`.gitignore` du site pour que rien n'y revienne par mégarde.

## 6. Pièges déjà rencontrés

À lire avant de toucher au RTL, aux polices ou aux visuels.

### Les nombres s'inversent en RTL

Chiffres, prix, numéros de téléphone et emails s'écrivent en latin **même en
arabe**. Sans précaution, l'ordre s'inverse à l'affichage. La classe
`.numerals` (`direction: ltr; unicode-bidi: isolate`) ou un `dir="ltr"` local
règle le problème. Toujours l'appliquer aux valeurs numériques.

### Le logo se retourne en RTL

En arabe, le **bloc** logo doit passer à droite — le flux du header s'en
charge — mais son **contenu** ne doit pas se retourner : le symbole reste
avant le mot. Sans `dir="ltr"` sur le conteneur, le symbole passait à droite
du mot. Un lockup ne se retourne jamais.

### Le motif DD écrase tout

Le filigrane répété paraît discret en maquette et devient dominant à l'usage.
Testé à 2,8 % : il concurrençait le texte. Ramené à 1 % : encore lu comme une
suite de logos, pas comme une texture. Sur les visuels aérés (couverture,
photo de profil) il a été **remplacé par un symbole unique très effacé**, ou
retiré. Sur le site, il ne fonctionne que derrière du contenu dense, à
0,014–0,022 d'opacité.

### `AnimatePresence` peut bloquer l'affichage

Le configurateur utilisait `AnimatePresence mode="wait"` : le compteur
avançait mais la question affichée restait figée, l'animation de sortie ne se
terminant jamais et le mode `wait` ne montant l'élément suivant qu'après.
Remplacé par un remontage franc sur changement de clé. **Ne pas rétablir.**

### Les polices Google expirent en développement

`next/font` applique un délai de 3 secondes **codé en dur, uniquement en
dev** (`fetch-css-from-google-fonts.js`). Sur une connexion lente, le
téléchargement échoue et le site s'affiche en police système.

Le bon réflexe : **relancer sans rien vider**. Vider `.next` supprime les
polices déjà téléchargées et force un nouveau tirage — c'est
contre-productif. En production, ce délai n'existe pas.

### Un build vert ne veut pas dire un site qui marche

Septembre 2026, apprise à nos dépens. `npm run build`, `tsc --noEmit` et
ESLint vérifient le **code** ; ils ne vérifient pas l'**affichage**. Un titre
rendu en encre sombre sur fond sombre, une marque SVG dont les tracés sortent
du cadre, un module qui ne monte jamais : tout cela passe les trois
contrôles sans un avertissement.

**Après chaque étape, ouvrir les pages et regarder.** Le minimum : l'accueil
dans les deux langues, la page touchée, et une démonstration. Puis commiter.
Un commit par étape — si quelque chose casse, on revient d'un cran et non de
quatre.

### Ne rien supprimer qui « semble » inutilisé

Même règle, autre versant : une police, un composant partagé ou un fichier
CSS qui paraît orphelin ne se supprime pas. Le gain est nul — quelques
kilo-octets — et le risque maximal : la référence oubliée casse une page que
personne ne rouvrira avant la mise en ligne.

> Exemple vécu : `DemoCard.tsx` avait été supprimé parce que la page qui
> l'utilisait venait de disparaître. Il a fallu le restaurer deux jours plus
> tard pour `/services`, et il ne compilait plus — la clé de dictionnaire
> qu'il lisait avait été purgée entre-temps.

Si un élément gêne vraiment, le laisser en place avec un commentaire qui dit
pourquoi il n'est plus appelé. Le mort visible coûte moins cher que le
ressuscité cassé.

### Ne pas builder pendant que le dev tourne

`npm run build` écrase `.next` et casse le serveur de développement en cours
(« Cannot find module './vendor-chunks/…' »). Arrêter le dev avant de builder.

**Et vérifier qu'il est vraiment arrêté.** Tuer la commande `npm run dev` ne
tue que l'enveloppe npm : le processus `next` survit, garde le port 3000, et
le build suivant corrompt `.next` sans rien dire. Le symptôme arrive plus
tard — `npm run start` échoue en `MODULE_NOT_FOUND` sur
`.next/server/webpack-runtime.js`. Contrôler le port avant de builder :

    Get-NetTCPConnection -LocalPort 3000 -State Listen

et, si `.next` est corrompu, le supprimer puis rebâtir — c'est un cache, il
n'est pas versionné.

Corollaire pour les mesures de performance : une page servie par le serveur
de développement pèse dix fois son poids réel (`react-refresh.js`, un
`main.js` de 1,1 Mo). Toute mesure faite sans vérifier qu'on est en
production est fausse. Repère : `/_next/static/development/` dans la liste
des requêtes.

### Un repli automatique qui dépend d'un glyphe

Sur `/demo/menu`, la ligne « ouvert · horaires » était en `flex-wrap`. Elle
tenait sur 308 px avec la police de repli, passait à 313 px une fois Karla
chargée, basculait alors sur deux lignes — l'en-tête gagnait 26 px et TOUTE
la page descendait d'autant. **0,157 de décalage cumulé, sur le seul
changement de police.**

Une mise en page dont le repli dépend de la largeur d'un glyphe tient par
chance. Quand deux éléments doivent tenir sur une ligne, on décide : empilés
en dessous d'une largeur, alignés au-dessus. Jamais « on verra bien ».

Même famille de piège : un libellé qui n'existe qu'après le montage (ici
l'indicateur d'ouverture, calculé sur l'heure du visiteur). Réserver sa place
avec une COPIE invisible du libellé le plus long, jamais avec une largeur en
pixels — elle se mesure toute seule, dans la police réellement chargée.

### Lighthouse : le SEO de 66 est voulu

Les démonstrations portent `robots: noindex`. Lighthouse compte cela comme
un échec (« Page is blocked from indexing ») et la note SEO tombe à 66.

C'est le seul audit SEO pondéré qui échoue : **sans cette règle, la note
serait de 100.** Il ne faut donc pas « corriger » le 66 — le corriger
reviendrait à laisser indexer un café fictif comme un établissement réel,
ce que la bande d'avertissement existe précisément pour empêcher.

Notes de référence de `/demo/menu`, septembre 2026 :

    mobile    Perf  96   Access 100   Bonnes pratiques 100   SEO 66
    desktop   Perf 100   Access 100   Bonnes pratiques 100   SEO 66
    LCP 2,7 s (mobile bridé) / 0,6 s (desktop) · CLS 0 · TBT 10 ms

### `openGraph` remplace, il ne complète pas

Une page qui déclare son propre objet `openGraph` **écrase** celui hérité,
image comprise. Sept pages sur neuf partaient sans visuel sur WhatsApp. Tout
passe désormais par le helper `lib/metadata.ts` — ne pas écrire d'objet
`openGraph` en dur dans une page.

### L'arabe et l'image Open Graph

Le moteur de `next/og` (satori) ne sait pas façonner l'écriture arabe : il
échoue sur les substitutions contextuelles GSUB. Testé avec la police par
défaut puis avec Amiri — dans les deux cas l'image arabe n'était pas générée
du tout. La carte de partage est donc en écriture latine pour les deux
langues. Une version arabe demandera une image fixe préparée dans un outil
graphique.

**Remplacer l'image d'une langue.** Déposer un PNG 1200×630 dans
`public/og/og-ar.png` (ou `og-fr.png`) : `ogImageUrl()` dans
`lib/metadata.ts` le préfère à l'image générée, sur toutes les pages de la
langue, au build suivant. L'image générée est servie par une route
ordinaire, `app/[locale]/og/route.tsx` (URL `/{locale}/og`), et non par la
convention de fichier `opengraph-image.tsx` : sur l'accueil, une image
déclarée par convention de fichier passait devant celle des métadonnées, et
un PNG déposé n'aurait jamais pu la remplacer.

### Le LCP est retardé par nos propres animations

Chaque élément LCP mesuré est un bloc de texte, livré avec
`style="opacity:0"` et animé par Framer Motion après hydratation. Load Time
et Load Delay sont à 0 ; **le Render Delay représente 80 à 87 % du LCP**
(2 300 à 3 000 ms). Vingt-six éléments sont livrés invisibles sur l'accueil.

### PowerShell et les crochets

`Test-Path "app\[locale]\..."` interprète les crochets comme des jokers et
retourne `False` sur un dossier existant. Utiliser `-LiteralPath`, ou bash.

### `grep -P` et la locale

`grep -P` échoue ici (« supports only unibyte and UTF-8 locales »). Pour
chercher de l'arabe ou compter des motifs Unicode, passer par Node.

---

## 6 bis. Décisions tranchées — plan V2 (novembre 2026)

Décisions définitives : ne plus les remettre en discussion.

**Ordre des chantiers** : A (démo Nadâ) → B (services) → C (pages
`/e-commerce` et `/applications`) → D (reste du site) → E (production et
mise en ligne).

**Hero de l'accueil MADDEV** : on raccourcit le texte, on ne réduit jamais la
taille du titre sur ordinateur.

| | Ligne 1 | Ligne en corail |
| --- | --- | --- |
| FR | « Bonjour, nous sommes MADDEV. » | « Sites web et applications. » |
| AR | « مرحبًا، نحن MADDEV. » | « نطوّر مواقع وتطبيقات. » |

Si le français dépasse trois lignes à 1440 px, montrer la capture avant de
toucher à la taille.

**Service « Logo et identité visuelle »** : l'identité MADDEV y est présentée
comme « notre propre identité » / « هويتنا », jamais comme une réalisation
client. Nadâ y figure comme « marque fictive de démonstration ».

**Suivi après la mise en ligne** : les deux formules actuelles,
`services.recurring.maintenance` et `services.recurring.ads` dans
`messages/*.json`, reprises telles quelles. La maintenance gagne un point :
« Renouvellement du domaine et de l'hébergement, à votre nom » /
« تجديد النطاق والاستضافة باسمك ». Aucun prix.

**Démo Nadâ** :
- concept unique, « le carnet de parfumeur » ; la carte de l'Algérie et les
  changements de teinte de toute la page sont abandonnés (contour pas assez
  fidèle) ;
- le fond reste le papier crème partout ; la couleur de chaque parfum ne
  sert qu'à son ruban adhésif, sa pastille et ses filets ;
- chaque page porte son lieu en texte ; Timimoun pour l'ambre ; musc et oud
  « Venu(e) de plus loin » ;
- sommaire de l'accueil : « Le carnet, six pages » (le coffret a sa page) ;
- fiche produit : galerie, prix, contenance et formulaire d'abord ; la page de
  carnet (histoire, pyramide avec ses durées) dessous. Rien ne passe entre le
  client et « Commander » ; seul le bouton « Commander » colle en bas d'écran
  sur téléphone ;
- papier ligné très léger, jamais derrière un formulaire ni un prix, retiré
  sous 640 px ;
- aucun numéro de téléphone : WhatsApp s'ouvre sans destinataire, message
  pré-rempli ;
- wilayas : jeu de données MIT à 69 wilayas, vérifié contre le Journal
  officiel 2026 n° 25 avant intégration ; aucun chiffre affiché, « Livraison
  dans toutes les wilayas » ;
- ajouts retenus : 1 à 11, 13 à 21, 23 à 28, 30, 32, 39, 40, 41, 43 ;
  écartés pour l'instant : 12, 22, 29, 31, 33 à 38, 42, 44 à 46.

## 7. Ce qui reste à faire, par priorité

État au 4 septembre 2026. Ce qui figurait ici et n'y est plus a été fait :
les trois différenciateurs sont explicites (« Aucun template » ouvre la page
Services), la réassurance est sous le formulaire de contact, l'audit du ton
français est passé, et la performance mobile a été corrigée à la racine —
plus aucun élément n'est livré invisible (voir §6 et §8).

### 1. Les quatre démonstrations restantes

Une seule à la fois, terminée et montrée avant de passer à la suivante :
des chantiers ouverts en parallèle donnent autant de moitiés de travail. Le
tableau, avec ce que chacune doit prouver, est en §11. Restent : boutique,
annonces, mariage, campagne.

Après chaque démo : captures desktop et mobile, liste des photos à fournir,
mise à jour de ce fichier.

### 2. Vérifications finales (étape 8)

Typecheck, build (dev arrêté), 16 pages à 390 px, `npm run vues`,
`npm run captures`, Lighthouse sur une démo.

### 6. Assets manquants

| Quoi | Où le déposer |
| --- | --- |
| Photo du fondateur | `public/about/` puis renseigner `about.photo` |
| Photos des démonstrations | `public/demo/<démo>/` — listes fournies démo par démo |

Les icônes d'application sont en place et correctes (les 192 px et
apple-touch étaient recadrées sur un fragment, régénérées depuis la 512).

### 7. Avant publication

- Le code est sur GitHub (`maddevdz-hub/maddev-site`, branche `main`), une
  étape = un commit poussé.
- `RESEND_API_KEY` dans les variables Vercel — sans elle, chaque envoi du
  formulaire affiche « L'envoi a échoué » (la demande reste dans les logs).
  Le formulaire n'affiche « envoyé » que si l'API répond `delivered: true`.
- Relecture de tout l'arabe par un locuteur natif : la conversion en standard
  est faite et vérifiée par script, mais sans relecture humaine.
- Test réel de l'ajout à l'écran d'accueil sur iOS et Android.
- Brancher `maddev.dev` (procédure dans le README).

---

## 8. Vérifications en place

**Règle : `npm run test:site` avant chaque push.** La suite Playwright
(`tests/`, mode d'emploi dans `tests/LISEZMOI.md`) teste le site entier en
arabe et en français, sur téléphone, tablette et ordinateur, contre le
serveur local (`npm run start` ou `npm run dev`). `npm run test:prod` teste
la production ; `npm run test:apercu -- <url>` un aperçu de branche. Le
résumé en français s'écrit dans `tests/RAPPORT.md`.

Ce qui a été mesuré et doit le rester :

- **Build** : 0 erreur, 0 warning.
- **Accessibilité** : 100 sur toutes les pages, dans les deux langues, mobile
  et desktop. Zéro échec de contraste WCAG AA.
- **Zones tactiles** : aucune sous 44 px (elles étaient 208 avant correction).
- **Mobile 390 px** : aucun scroll horizontal sur les 16 pages.
- **RTL** : aucune propriété physique non appariée ; les seules restantes
  (`translate-x`, `origin-left`) ont toutes leur variante `rtl:`.
- **Langues** : aucune fuite de français sur les pages arabes et
  réciproquement, hormis le « ع » du sélecteur de langue.
- **Chaînes interdites** : zéro *lorem*, *TODO*, *24 500*, *Super Meuble*,
  *Rusicade*, et aucune mention de *Next.js* côté visiteur.
- **Contenu livré visible** : zéro élément rendu par le serveur en
  `opacity: 0` sur les 16 pages. C'était la cause unique du LCP dégradé.

      for p in "" services process a-propos site-ou-facebook contact quiz; do
        curl -s "http://localhost:3000/fr/$p" | grep -c 'opacity:0'
      done

- **Nombres en RTL** : les tranches de budget du configurateur et les
  horaires sont isolés (`components/ui/Numerals.tsx`). Vérification par
  l'ordre **visuel** — position X des nœuds de texte — et non par l'ordre du
  DOM, qui est toujours correct et ne prouve rien.
- **Démonstrations** : `noindex` sur chacune, absentes du `sitemap.xml`,
  bande d'avertissement présente dans les deux langues.

Commandes :

    npm run dev        # ne pas vider .next au préalable
    npm run build      # arrêter le dev avant, puis RELANCER le dev
    npm run typecheck

Et, après chaque étape, la vérification que ces trois commandes ne font pas :
**ouvrir les pages et regarder** (§6).

---

## 9. La page /realisations a été supprimée

> Nettoyage de novembre 2026 : plus aucun lien n'y renvoie (seule la
> redirection 301 subsiste), la chaîne « Voir nos réalisations » est supprimée
> des deux dictionnaires, et `/services` n'affiche plus « Démonstration en
> préparation » — un badge ne dit que ce qui existe.

Septembre 2026. **Raison : un seul client réel.** Une page « Réalisations »
avec un projet unique souligne le vide au lieu de montrer la force. Le
visiteur compte les vignettes avant de les lire.

Ce qui a été fait :

- la page et sa route sont supprimées, la navigation et le pied de page
  n'y renvoient plus, le sitemap ne la contient plus ;
- `/realisations` et `/{ar,fr}/realisations` redirigent en **301** vers
  `/services` (`next.config.mjs`) — un permanent transmet à Google le crédit
  de l'ancienne page au lieu de le perdre ;
- les clés `nav.work`, `meta.work` et le contenu de la section `work` des
  dictionnaires ont été retirés ; seul `work.labels` survit, encore utilisé
  par la réalisation vedette de l'accueil.

**Le showroom de meubles de Bordj Bou Arréridj**, seul client réel, devient
la démonstration du service « Site vitrine » sur `/services`, présenté pour
ce qu'il est — un vrai client, avec son lien en ligne. Il ne porte donc
**pas** la bande « démonstration fictive » : la lui coller mentirait dans
l'autre sens.

La page reviendra quand il y aura plusieurs clients à y mettre. `/services`
devient d'ici là la page unique où le visiteur voit tout.

---

## 10. La page /services

C'est LA page qui décide. Un visiteur qui hésite entre nous et un concurrent
ne lit pas notre discours : il regarde ce qu'on a fait. Elle a remplacé
`/realisations` (§9) et porte désormais toute la preuve.

### La règle de composition : l'image domine

Six blocs, dans un ordre qui va du plus facile à décider au plus engageant —
menu QR, rendez-vous, boutique, site vitrine, annonces, campagne — puis une
carte discrète pour les invitations de mariage. Chaque bloc porte une image
qui occupe la colonne la plus large, le bénéfice en titre, **deux lignes**
sous le titre, **trois points** et pas cinq, le délai, un bouton.

> L'ancienne version alignait cinq points par service à côté d'un cadre vide
> contenant une icône. Le visiteur lisait beaucoup et ne voyait rien. Au-delà
> de trois points, une liste devient un mur.

### Les images sont de vraies captures, produites par un script

    npm run dev        # dans un terminal
    npm run captures   # dans un autre

`scripts/captures.mjs` pilote le Chrome installé sur la machine
(puppeteer-core, pas puppeteer : aucun Chromium de 180 Mo à télécharger) et
écrit dans `public/services/`. Il ne photographie pas une page d'accueil : il
**conduit la démo** jusqu'à l'écran qui prouve quelque chose — l'agenda avec
ses créneaux pris pour le cabinet, la carte pour le café.

Le script **échoue franchement** : si une page répond en erreur (statut ≥ 400)
ou si un élément attendu manque, il s'arrête avec un code de sortie non nul et
laisse le fichier existant intact. Les captures sont `capture-menu.png`
(Café Zitouna, plus affichée : le bloc Menu QR montre URBEX, voir §5),
`capture-el-yasmine.png` (nom changé avec la démo : `next/image` met en cache
par URL, un même nom aurait servi l'ancienne image) et `capture-showroom.jpg`.

Chaque démo a aussi son **parcours en trois écrans** (`etape-zitouna-1…3.png`,
`etape-el-yasmine-1…3.png`), pris en conduisant la démo sur un écran de
téléphone. La démo du menu n'a **pas d'écran gérant** : son parcours est celui
du client du café (affiche QR, carte, appel du serveur), pas une modification
de prix qu'on ne sait pas montrer. Ne pas la simuler.

Refaire les captures après toute modification d'une démo. Une capture faite à
la main finit toujours par dater, et l'on se retrouve à vendre un écran qui
n'existe plus.

Le showroom de meubles est capturé sur son **site en ligne**, en JPEG : c'est
une photographie, elle pèse dix fois moins qu'en PNG. La même capture alimente
la carte du projet vedette de l'accueil (`image` dans `content/projects.ts`) :
sans elle, la carte affichait un cadre gris vide.

### Une seule source pour les services

`content/services.ts` décrit les 8 services une fois. `/services`, l'accueil,
le menu déroulant du formulaire, le configurateur, les données structurées et
`app/api/contact/route.ts` la lisent ; ajouter ou renommer un service se fait
à cet endroit seulement. Le site vitrine n'a **pas** de démo `/demo/vitrine` :
c'est le vrai showroom (client réel, sans bande fictive) qui l'illustre,
partout, y compris comme `exampleProject` du configurateur.

Chemin du devis : `contact?service=<slug>`. Un slug inconnu n'est pas perdu : il
apparaît dans l'email sous la forme `« slug » (non reconnu)`.

### Les services sans démonstration

Ils portent un visuel **dessiné**, jamais un cadre vide : le message WhatsApp
complet pour la boutique, les filtres et leurs résultats pour les annonces,
l'entonnoir pour la campagne. Chacun montre le bénéfice, pas une icône.

⚠️ Ces visuels contiennent du TEXTE et vivent sur le site MADDEV, qui est
bilingue : ils doivent être traduits. Un message WhatsApp en français au
milieu d'une page arabe se remarque immédiatement.

### Vérifier la page

    npm run vues

Capture les blocs en FR et AR, desktop et mobile, dans un dossier temporaire,
pour les regarder. Le défilement y est volontairement lent : plus vite,
l'IntersectionObserver n'a pas le temps de révéler les blocs et l'on
photographie des sections vides en croyant à un bug (erreur commise, puis
corrigée, en septembre 2026).

---

## 11. Les démonstrations

Le studio n'a **qu'une seule réalisation cliente réelle**. Les démonstrations
comblent cet écart : des projets fictifs, complets et utilisables, qui
montrent le résultat métier par métier. Elles remplacent les maquettes
gratuites qu'on offrait auparavant pour décrocher un client.

### La bande, condition de tout le reste

Chaque page de démonstration porte, en haut, avant tout autre contenu :

    FR   Démonstration — projet fictif conçu par MADDEV
    AR   نموذج توضيحي — مشروع افتراضي من تصميم MADDEV

Source unique : `components/demo/DemoBanner.tsx`. Elle ne se retire pas, ne
se réduit pas à une icône, ne disparaît pas au défilement. C'est elle qui
distingue une démonstration d'une fausse référence — et c'est cette franchise
qui rend croyable le seul vrai client.

### Trois règles techniques

1. **Hors de `app/[locale]/`.** Une démo rend son propre `<html>` : elle
   n'hérite ni de l'en-tête, ni du pied de page, ni des polices du studio.
   Le visiteur doit voir le site d'un café, pas une page MADDEV déguisée.
2. **`noindex, nofollow`** dans ses métadonnées, et absence du `sitemap.xml`
   (qui se construit depuis `routes`, où les démos ne figurent pas). Un
   projet fictif indexé finirait par être pris pour un vrai.
3. **Aucun jeton de la charte MADDEV.** Couleurs, polices et rayons vivent
   dans le CSS local de la démo et ne migrent jamais vers `tailwind.config`.

### La langue des démonstrations

**Français seul**, décidé en septembre 2026. Ces démos s'adressent à des
professionnels — médecins, gérants de showroom, avocats — qui lisent le
français, et maintenir une version arabe de six démonstrations coûterait plus
qu'elle ne rapporterait. **Le site MADDEV, lui, reste bilingue.**

Conséquence dans le code : le contenu des démos utilise des chaînes simples
(`name: 'Café Zitouna'`) là où le site utilise `{ fr, ar }`. Les routes n'ont
plus de segment de langue, et les polices arabes ont été retirées des deux
démos — une police chargée pour un texte qui n'existe plus est du
poids gratuit sur chaque visite.

### Routage

    /demo/menu            la démo
    /demo/menu/affiche    l'affiche du QR, imprimable
    /demo/rendezvous      la démo

Pas de segment de langue : le middleware laisse passer tout ce qui commence
par `/demo/`. C'est cette adresse courte qu'encode le QR code imprimé.

### Ce qu'une démonstration doit prouver

Pas décrire : **prouver**. Le visiteur ouvre la démo et s'en sert. Les
filtres filtrent, la recherche cherche, le calendrier refuse les créneaux
pris, le panier calcule, le formulaire valide et confirme. Données locales,
aucune base — mais comportement complet. Une démo dont les boutons ne font
rien dessert plus qu'elle ne sert.

Deux exigences de fond, également non négociables :

- **Identité propre à chaque démo.** Six fois le même gabarit repeint se
  repère en trois secondes et prouve l'inverse de ce qu'on veut montrer. Une
  menuiserie d'art, une clinique et une agence immobilière n'ont ni les mêmes
  couleurs, ni la même typographie, ni la même densité.
- **Contenu crédible et local.** Vrais plats algériens, wilayas et quartiers
  réels, produits plausibles. Prix ronds et manifestement illustratifs.
  Jamais « Produit 1 », jamais « Lorem ».

Cible de qualité : le niveau d'un studio européen. C'est l'écart avec ce que
livre un prestataire local qui doit sauter aux yeux.

### État des démonstrations

Six démonstrations prévues, dont deux terminées. Le site vitrine n'en a pas :
le vrai showroom le remplace (voir §10). L'ancienne « Atelier Nour » est
abandonnée.

| Démo | Route | Ce qu'elle doit prouver | État |
| --- | --- | --- | --- |
| Café Zitouna | `/demo/menu` | la carte change en 30 s, sans réimprimer | **terminée** |
| Nadâ — parfums & soins | `/demo/boutique` | la commande arrive complète **et vérifiée avant l'envoi** : formulaire wilaya / commune sur la fiche produit, puis tableau de bord du marchand qui repère les commandes douteuses (numéro invalide, doublon, client qui a déjà refusé), confirme et expédie depuis un seul écran. La plus aboutie des démos | **en cours** (identité et photos faites) |
| Clinique Dentaire El Yasmine (fictive) | `/demo/rendezvous` | le téléphone cesse de sonner. Le cœur n'est PAS la prise de rendez-vous : c'est le rappel WhatsApp la veille et l'annulation autonome | **terminée** |
| Dar Immo | `/demo/annonces` | recherche wilaya / budget / type / pièces, fiche avec galerie et plan, demande de visite. Le client trouve sans appeler quinze fois | à faire |
| Moncef & Lina | `/demo/mariage` | les invités confirment en un clic. **L'aperçu WhatsApp est vital** : des centaines de personnes le verront avant d'ouvrir. Registre littéraire | à faire |
| Sofa Prestige | `/demo/campagne` | où mène une campagne publicitaire et pourquoi la page convertit. Une page, un objectif | à faire |

### Ce qui existe pour la démo terminée

    app/demo/menu/                    layout (html, polices, CSS local), page, affiche
    components/demo/menu/             MenuBoard, DishArt, OpenNow, ZitounaMark, PrintButton
    content/demos/menu.ts             22 plats, 5 catégories, allergènes, suggestions
    lib/qr.ts                         QR en SVG, côté serveur, correction niveau Q

Identité : terre cuite `#b4532a` et crème `#fbf3e7`, Fraunces + Karla —
aucune de ces polices n'est utilisée ailleurs. Français seul depuis
septembre 2026, donc plus aucune police arabe dans les démos.

Ce qui fonctionne réellement, et qui a été vérifié à l'écran :

- filtres cumulatifs (ET, pas OU), avec le **compte des plats restants**
  affiché EN TÊTE de rangée — placé après les puces, il tombait hors de
  l'écran sur un téléphone, et une réassurance qu'il faut aller chercher
  n'en est plus une ;
- un plat s'ouvre en panneau : illustration en grand, texte long,
  allergènes, ajout à la commande ;
- la commande s'additionne, se retrouve dans l'appel du serveur avec son
  total, et chaque ligne se retire ;
- l'appel du serveur aboutit à un état visible, dit sans effet réel ;
- suivi de lecture des catégories ; indicateur d'ouverture calculé sur
  l'heure du visiteur ;
- au défilement, la barre se compacte (elle reprend le nom du café, replie
  les filtres) et le bouton d'appel devient une pastille ronde.

Deux pièges rencontrés là-dessus :

- une rangée repliée par `grid-template-rows: 0fr` garde ses boutons dans
  l'ordre de tabulation. Il faut `visibility: hidden` (classe `.zt-collapse`,
  avec un délai égal à la durée du repli) ;
- le bouton flottant recouvre le bas de page. La marge est posée sur `body`,
  pas sur la liste : le bouton survole la page entière.

### Les visuels : dessinés, pas photographiés

Décidé en septembre 2026 : **aucune photographie ne sera fournie**. Les
visuels des démonstrations sont produits en SVG et en CSS — compositions
typographiques, illustrations dessinées, motifs géométriques inspirés du
zellige, dégradés. Ce n'est pas un pis-aller : un site tenu sans photo vaut
mieux qu'un site aux images médiocres, et le dessin évite les néons et les
sourires de banque d'images.

Interdits : le rectangle gris avec une icône, l'émoji en guise
d'illustration, l'image de remplacement répétée, l'espace vide non traité.
**Chaque bloc visuel est une décision de design, jamais un emplacement en
attente.** Un champ image optionnel reste prévu partout : si de vraies photos
arrivent un jour, elles remplacent le visuel sans refonte.

**Les plats du menu sont dessinés** (septembre 2026). Une lettre dans un
carré tenait lieu d'image : sur une carte de café, c'est le pire endroit où
économiser — personne ne commande un plat qu'il ne voit pas.

`components/demo/menu/DishArt.tsx` — **treize symboles pour vingt-deux
plats**. La réutilisation est la règle, pas un raccourci : un plat sans
illustration propre reprend celle de sa catégorie, et plusieurs plats
partagent le même dessin dans une teinte différente (le tadjine zitoun prend
le vert olive, la chakhchoukha le rouge). Vingt-deux dessins distincts
pèseraient plus lourd et se ressembleraient moins.

Ce qui fait qu'on les lit comme une seule main :

- même grille de 64 × 64, mêmes marges ;
- aplats seulement, aucun dégradé, palette du café et rien d'autre ;
- la nourriture vue de dessus, comme on la photographie ; les boissons vues
  d'un angle haut, sans quoi un verre se réduit à un rond ;
- trois ou quatre formes par dessin, jamais plus.

Vérification : les regarder toutes ensemble avant de les câbler. Six des dix-
sept ne tenaient pas au premier jet — un verre crème sur fond crème dont il
ne restait que la paille, une théière dont le bec disparaissait, une tartine
qui se lisait comme une pierre tombale. On ne le voit qu'en planche.

Un champ `image` reste prévu sur chaque plat : si de vraies photos arrivent,
elles remplacent le dessin sans toucher au reste.

### Les photographies de la démo menu

Deux photographies d'ambiance sont en place depuis septembre 2026 :
l'en-tête et le bandeau de la catégorie « Cafés et thés ».

    photos-sources/menu/    les originaux fournis, versionnés. On doit
                            pouvoir refaire un recadrage dans deux ans.
    public/demo/menu/       ce qui est servi. ENTIÈREMENT reconstruit par
                            `npm run photos` — ne rien y déposer à la main.
    content/demos/menu-photos.ts   fichier GÉNÉRÉ : dimensions réelles et
                            vignette floue. Les composants les lisent là.

Les fichiers d'origine pesaient de 800 ko à 3 Mo, jusqu'à 5 310 px de large :
quatorze mégaoctets pour deux images utiles. `npm run photos` recadre et
réencode — 14 Mo → 190 ko servis.

**Règles apprises sur ces deux images :**

- **Un bandeau par catégorie, jamais une vignette répétée.** La même photo
  cinq fois dans un écran se voit immédiatement et fait bâclé.
- **Une catégorie passe en photo d'un bloc, ou reste dessinée d'un bloc.**
  Trois vignettes photo au milieu de dix-neuf dessins ne se lisent pas comme
  un choix, mais comme un import inachevé.
- **Regarder chaque photo avant de l'utiliser.** Sur six photos de plats
  fournies, trois étaient inutilisables : un filigrane iStock en clair, un
  gobelet portant la marque d'une autre enseigne, et un plat qui n'était pas
  celui annoncé. Aucune n'aurait échoué à un build.
- **Une photo de banque d'images trahit son origine.** Celle de l'en-tête est
  un torréfacteur asiatique ; sur grand écran, son ardoise se lisait — « Cold
  Brew », « Cappuccino ». Elle est désormais floutée de 3 px et voilée : elle
  vaut comme TEXTURE, pas comme portrait d'un lieu.

**Contrastes de l'en-tête, mesurés et non estimés** (`npm run contraste`).
Le script rend le texte transparent, photographie la zone et parcourt tous
les pixels situés derrière chaque glyphe ; le rapport annoncé est celui du
PIRE pixel, jamais une moyenne :

    Nom du café              7,63:1  (390 px)   9,05:1  (1280 px)
    Indicateur d'ouverture   6,79:1              6,79:1
    Horaires                 6,17:1              6,12:1

Il mesure la boîte des GLYPHES, pas celle de l'élément : la première version
englobait la pastille verte de l'indicateur et annonçait 1,63:1 — un échec
mesuré sur un pixel que personne ne lit reste un échec faux.

### Ce qui existe pour la prise de rendez-vous

    app/demo/rendezvous/              layout (html, métadonnées noindex), page, CSS local, images de partage
    components/demo/rendezvous/       Site, sections/ (Accueil, Questions…), Dessins, CadreVisuel
    content/demos/rendezvous/         reglages, soins, marque
    lib/demos/rendezvous/             calcul des créneaux, formats
    tailwind.rendezvous.config.ts     config Tailwind propre à la démo

Cette démo a été **portée** dans le projet depuis un dossier séparé, avec
réécriture des alias. Son identité est **fictive de bout en bout** : Clinique
Dentaire El Yasmine, Hydra (Alger), orthodontie et esthétique dentaire, samedi
au jeudi de 8 h à 16 h. Aucun chiffre de confiance n'est affiché ; les trois
faits de l'accueil sont ceux de la démo (6 j/7, rappel 24 h avant, 6 soins avec
leur durée réelle).

**Règle absolue : aucune trace d'une identité réelle** (nom du cabinet
d'origine, quartier, praticien, note ou nombre d'avis) dans le code, les
métadonnées, les images de partage, le README, les commentaires **et les
messages de commit**. À vérifier par recherche dans tout le dépôt avant chaque
livraison.

Pas de visite guidée, volontairement : la page a été supprimée. Les six soins
et l'arcade dentaire sont **dessinés** en SVG (`Dessins.tsx`, variables CSS de
la démo), jamais un cadre vide. Une FAQ de cinq questions (`<details>`, la
première ouverte) répond aux objections.

**Piège Tailwind 3 : `@config` fuit.** Le `@config` d'une feuille de style
s'applique aux feuilles suivantes du même processus. Chaque feuille (`globals.css`,
`menu.css`, `rendezvous.css`) déclare donc son propre `@config` ; sans cela, tout
le site répondait en 500 (« la classe `font-body` n'existe pas »).

**Le mécanisme à ne pas casser.** Réserver un créneau l'ajoute à `booked` :
il apparaît alors « Pris » dans l'agenda. L'annuler l'en retire, et le
créneau redevient cliquable. Sans cette liste, on annulerait un créneau qui
n'a jamais cessé d'être libre — le bouton existerait, mais ne prouverait
rien. C'est le seul argument que cette démo doit faire passer.

Les créneaux occupés viennent d'une fonction déterministe (`slotTaken`) : le
même planning s'affiche à chaque visite. Un tirage aléatoire donnerait une
démonstration qu'on ne peut pas montrer deux fois de la même façon.

Le calendrier est calculé après le montage, jamais au rendu serveur — le
serveur ignore le fuseau du visiteur. D'où le squelette de même hauteur au
premier rendu, qui évite tout saut de mise en page.

### Les images des démos

Aucune photo n'est encore fournie. Chaque démo prévoit ses emplacements et
un état d'attente dessiné — **jamais un rectangle vide**. Pour le café :
`public/demo/menu/<slug>.jpg` (22 plats, carré 800 px) et
`cafe-interieur.jpg` (2000 × 1200). Il suffit de déposer le fichier et de
renseigner `image:` / `cover:` dans `content/demos/menu.ts` ; `next/image`
sert alors de l'AVIF ou du WebP, produit les tailles, diffère le chargement,
et la place est déjà réservée — décalage de mise en page nul.

La liste complète, avec les termes de recherche Unsplash ou Pexels, est
donnée démo par démo au moment de la livraison.

---

## 12. Journal des décisions

Les tournants du projet, pour comprendre pourquoi le site est dans cet état.

| Décision | Effet |
| --- | --- |
| Suppression des prix | Grille tarifaire inventée retirée ; la question budget qualifie sans chiffrer |
| Deux projets sur trois supprimés | Non livré et interne — il ne reste qu'une réalisation vérifiable |
| Suppression des mockups CSS | Six faux écrans avec faux prix et fausses statistiques retirés |
| Le bilinguisme cesse d'être un argument | 13 mentions commerciales supprimées, 3 clés JSON renommées |
| Titres réécrits en bénéfice | Champ `benefit` ajouté ; `name` réservé aux usages techniques |
| Titres de page alignés sur la promesse | 5 `<title>` sur 8 réécrits ; `h1` et `<title>` de l'accueil identiques |
| Registre arabe unifié en parlé | ~110 remplacements sur 6 fichiers, les 8 pages vérifiées |
| Token `txt3` retiré | Échouait le contraste AA ; la hiérarchie passe par taille et graisse |
| `dir="ltr"` sur le lockup | Le contenu du logo ne se retourne plus en arabe |
| Helper `lib/metadata.ts` | 7 pages sur 9 partaient sans image de partage |
| Hero et en-têtes désanimés | 26 éléments livrés invisibles sur l'accueil, 0 aujourd'hui ; `Reveal` réécrit en CSS, Framer Motion retiré de la révélation au défilement ; ~35 kB de JS en moins par page |
| Next.js retiré de la vitrine | 3 mentions visiteur supprimées ; la statistique du hero devient « 0 template utilisé », qui est mesurable et sert le différenciateur |
| Démonstrations autorisées | La règle « aucun projet fictif » devient « aucun projet fictif **non identifié** » ; la bande d'avertissement est la contrepartie |
| Registre arabe : standard | Quatrième bascule. Les démos sont conformes, le site reste à convertir (§2, §7) |
| Projet sous git | Dépôt local, `.gitattributes` pour figer les fins de ligne en LF, `engines: node >=18.17`. Reste à pousser |
| `/realisations` supprimée | Un seul client réel : la page soulignait le vide. 301 vers `/services`, qui devient la page unique de la preuve |
| `/services` refaite autour des captures | L'image domine, trois points par bloc au lieu de cinq, captures produites par script |
| Démos en français seul | Elles s'adressent à des professionnels francophones ; six versions arabes à maintenir coûtaient plus qu'elles ne rapportaient. Le site reste bilingue |
| Registre arabe : conversion faite | Cinquième état : 101 chaînes de `ar.json` et `content/*.ts` en standard moderne, d'un seul bloc, vérifiées par script |
| Source unique des services | `content/services.ts` : 8 services, lus partout ; configurateur couvrant 7 situations ; le showroom illustre le site vitrine |
| Démo rendez-vous refaite | Clinique Dentaire El Yasmine, entièrement fictive, dessins SVG, FAQ, sans visite guidée |
| Nettoyage `/services` | Plus de « en préparation », libellé du devis dans la source, captures qui échouent franchement |
| Vrai logo | Source unique `public/logo/maddev-mark.svg`, deux aplats sans dégradé ; `npm run logo` régénère tracés, favicon, icônes et lockups |
| Design : un accent par écran | Dégradé réservé au titre de tête et au bouton principal ; `/services` aéré, bouton pleine largeur sur mobile ; monochromes du logo en aplat plein |
| Démo boutique : Nadâ remplace Zahra | Parfumerie fictive, paiement à la livraison, formulaire sur la fiche et tableau de bord ; photos Pexels et Unsplash sans marque (`photos-sources/boutique/CREDITS.md`), pipeline `npm run photos:boutique` ; livraison « dans toutes les wilayas » (69 depuis le JO 2026 n° 25) |
