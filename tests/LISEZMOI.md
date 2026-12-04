# Suite de tests du site MADDEV

Playwright, avec le Chrome installé sur le poste (aucun navigateur téléchargé),
axe pour l'accessibilité, Lighthouse sur la production.

## Lancer

    npm run start                                   # ou npm run dev — jamais de build pendant le dev
    npm run test:site                               # http://localhost:3000
    npm run test:prod                               # https://maddev-site.vercel.app
    npm run test:prod -- --envoi-reel               # + UN vrai e-mail « [TEST] »
    npm run test:apercu -- https://…vercel.app      # un aperçu de branche (mobile-pro…)

Options Playwright après `--` : `--project=mobile`, un fichier
(`tests/07-interactions.spec.ts`), `-g "questionnaire"`…

**Règle : `npm run test:site` avant chaque push** (CONTEXTE.md).

Aperçus Vercel : ils sont protégés par la connexion Vercel. Pour les tester,
exporter `VERCEL_AUTOMATION_BYPASS_SECRET` (Vercel → Settings → Deployment
Protection → Protection Bypass for Automation).

## Résultats

- `tests/RAPPORT.md` : résumé en français (échecs avec page, langue, écran,
  message et capture ; avertissements ; scores Lighthouse).
- `npx playwright show-report tests/rapport-html` : rapport détaillé.

Ces sorties ne sont pas versionnées.

## Projets et langues

Trois projets : `mobile` (390 × 844), `tablette` (768 × 1024), `ordinateur`
(1440 × 900). Chaque test qui dépend de la langue tourne en arabe et en
français. Ce qui ne dépend pas de la taille d'écran (HTTP, SEO, API) ne tourne
qu'une fois ; la mise en page parcourt 360, 390, 768, 1024 et 1440 px.

## Ce qui est vérifié

| Fichier | Contenu |
| --- | --- |
| 01-pages | sitemap 200, démos 200, 404, anciennes routes 301, racine selon la langue |
| 02-seo | titres et descriptions uniques, canonical, hreflang réciproques, og:image, noindex des démos, robots.txt, origine |
| 03-langues | lang/dir, aucune clé brute, ni « undefined », ni français dans une page arabe |
| 04-regles-contexte | mots interdits (exception unique : titre du hero), بموافقة, pluriel كم, aucun prix, démos : bande et aucun numéro |
| 05-mise-en-page | défilement horizontal, images, alt, erreurs console, boutons recouverts par un élément fixe |
| 06-navigation | en-tête et pied de page, menu mobile (Échap, focus piégé), changement de langue, ancres |
| 07-interactions | rail, onglets et accordéons, FAQ, questionnaire, bande défilante, avis gratuit, WhatsApp, QR |
| 08-formulaire | erreurs par champ, chiffres arabes-indiens, succès (API interceptée) ; API directe en local |
| 09-demos | boutique (parcours:boutique), menu, rendez-vous |
| 10-accessibilite | axe (serious/critical), lien d'évitement, focus, clavier, cibles ≥ 44 px, contraste |
| 11-poids | avertissements : poids, images > 300 Ko, formats ; Lighthouse en production |
| 12-mouvement-reduit | aucune animation infinie |
| 13-entetes-securite | avertissements : X-Content-Type-Options, Referrer-Policy, cadres |

## Aucun e-mail n'est envoyé

Les tests d'interface interceptent `/api/contact`. Les tests directs de l'API
ne tournent qu'en local (sans clé Resend) avec une adresse IP fictive. Le seul
vrai envoi exige `--envoi-reel` sur la production.
