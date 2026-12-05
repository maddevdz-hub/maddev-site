# Plan de finition — MADDEV

Tout ce qui reste, dans l'ordre. Une case se coche dans le même commit que le
travail qu'elle décrit. Relire ce fichier au début de chaque session et après
chaque compaction. Ne jamais commencer une étape tant que la précédente n'est
pas cochée, sauf instruction contraire.

Règles inchangées : CONTEXTE.md fait foi, un commit par étape, ouvrir et
regarder après chaque changement, jamais de build pendant le serveur dev, grep
avant toute suppression, deux relectures de l'arabe. Rapport court à la fin de
chaque section numérotée.

## 0. Finition accueil
- [x] Étape 1 — Corrections de texte : mention URBEX sans l'accord du gérant ; arabe au singulier (يصلك، هاتفك)
- [x] Étape 2 — Démo Café Zitouna sans numéro de téléphone
- [x] Étape 3 — Accessibilité : sous-navigation des groupes à 44 px, bouton aria-expanded du menu, « Voir côté patient »
- [x] Étape 4 — Section « أعمالنا / Nos travaux » : le rail (remplace FeaturedWork sur l'accueil)
- [x] Étape 5 — « Scannez pour essayer » sur ordinateur (QR sur chaque carte du rail)
- [x] Étape 6 — Section « نصنع للهاتف أوّلًا / Pensé d'abord pour le téléphone »
- [x] Étape 7 — Bouton WhatsApp flottant contextuel
- [x] Étape 8 — « فحص مجاني لصفحتك / Un avis gratuit sur votre page » (accueil et /contact)
- [x] Étape 9 — Fin du questionnaire : activité dans le message WhatsApp (si disponible)
- [x] Étape 10 — Deux décisions à montrer : visuel DD du hero sur téléphone ; texte de la page Confidentialité, puis la page
- [x] Étape 11 — Vérification finale (typecheck, lint, build, verifie:liens, verifie:boutique, parcours:boutique, grep, captures) puis push
- [x] Étape 12 — Liste exacte de ce que le propriétaire fait sur Vercel (variables, Resend, tests en production)
  - Liste remise le 30 novembre 2026. Point clé : NE PAS définir CONTACT_FROM_EMAIL tant que maddev.dev n’est pas vérifié chez Resend (sinon l’envoi échoue) ; le compte Resend doit être celui de maddev.dz@gmail.com.

## 0b. Retouches accueil (après relecture du 30 novembre 2026)
- [x] Étape 1 — PhoneFirst : étiquette « Zone du pouce » hors du cadre (ordinateur seulement), halo centré sur le bouton de commande, colonnes fondues sur les quatre bords et entières, filigrane DD dans la section
- [x] Étape 2 — Rail sur téléphone : cartes à ≈ 82 % de l'écran sous md, la suivante dépasse, padding de fin
- [x] Étape 3 — Supprimer FeaturedWork.tsx ; description AR de la page Confidentialité (« ملفّ تعريف الارتباط الخاص باللغة »)
- [x] Étape 4 — Bande défilante « Nous créons pour » sous les quatre promesses (TrustBar)
- [x] Étape 5 — Vérification (typecheck, lint, build, verifie:liens, captures, arabe) puis push

## 0c. Retouches accueil (après relecture du 1er décembre 2026)
- [x] Étape 1 — Bande des activités, liste AR : « مقاهٍ », ajout de « بيتزيريات » (10 éléments, parité FR/AR)
- [x] Étape 2 — Préfixe sans tatwil : « نعمل مع / Nous travaillons avec »
- [x] Étape 3 — Mouvement réduit : aucun point séparateur orphelin en début ou fin de ligne
- [x] Étape 4 — Sous sm : bouton WhatsApp dans la barre fixe du bas (hook partagé avec WhatsAppFloat), bouton flottant masqué
- [x] Vérification (typecheck, lint, build, verifie:liens, arabe) puis push

## 0d. Version téléphone (branche mobile-pro, ne pas fusionner sans accord)
Sous 640 px seulement ; à partir de 640 px, rendu identique (comparaison pixel à pixel à 1440).
- [x] Étape 1 — En-tête mobile 60 px : logo + « القائمة / Menu », la langue passe dans le menu
- [x] Étape 2 — Menu plein écran : liens numérotés 01–05, AR/FR, WhatsApp et e-mail, focus, Échap, défilement bloqué
- [x] Étape 3 — Hero mobile : titre affirmé, deux boutons dans le premier écran, chiffres en une rangée
- [x] Étape 4 — Sections numérotées « 01 — … », rythme vertical régulier
- [x] Étape 5 — Services de l’accueil : trois onglets, lignes compactes, étiquettes en langage client
- [x] Étape 6 — Bloc « كيف نعمل / Notre méthode » (4 étapes reprises de /process)
- [x] Étape 7 — /services : onglets collants, détails en accordéon, hauteur divisée au moins par deux
- [x] Étape 8 — Apparition légère au défilement (une fois, coupée en mouvement réduit)
- [x] Étape 9 — Cibles ≥ 48 px, texte courant 16 px, rien sous la barre du bas
- [x] Vérification (typecheck, lint, build, verifie:liens), push de la branche, URL d'aperçu

## 0e. Finition design (branche mobile-pro, ne rien fusionner sans accord)
- [x] Phase 0 — Synchroniser : main fusionnée dans mobile-pro (suite de tests incluse) ; test:site : 278 passés, 24 échoués
  - Bloquant : aucun.
  - À corriger : sélecteur de langue (nom accessible sans « FR » visible) sur les 8 pages arabes à 1440 ; liens de la bande des services sous 44 px sur téléphone (/fr, /ar).
  - À corriger hors périmètre (démos interdites) : axe label-content-name-mismatch sur /demo/boutique (5 pages), /demo/rendezvous, et /fr/services qui les intègre.
  - Détail : libellé français du champ anti-robots dans /ar/contact.
- [x] Phase 1 — Hero : un seul grand titre, chapeau, note, « Voir nos travaux », sans motif ni grille des services
- [x] Phase 2 — Design : audit, puis améliorations page par page (390, 768, 1440, AR et FR)
- [x] Phase 2-bis — Mouvement de l'accueil (hero, cercle DD, boutons, titres, rail, méthode, compteur, CTA)
  - Lighthouse mobile, médianes de 6 passages alternés avant/après : /ar 85 → 85 (LCP 4,30 → 4,31 s), /fr 90 → 89 (LCP 3,63 → 3,78 s), CLS 0 → 0.
  - Écart assumé : le titre monte d'un seul bloc (en deux blocs, il cessait d'être l'élément LCP).
- [x] Phase 3 — Corriger les échecs de tests réels de la phase 0
  - Corrigés : sélecteur de langue (nom accessible = texte visible + action), liens de la bande des services à 44 px.
  - Non corrigés, listés : démos (périmètre interdit) et /services qui les intègre ; détail : libellé français du champ anti-robots dans /ar/contact.
- [x] Phase 4 — Vérification (typecheck, lint, build, test:site, verifie:liens, diff messages/content, greps, captures)
  - test:site : 287 passés, 15 échoués (tous hors périmètre : démos, /services qui les intègre ; détail du champ anti-robots). verifie:liens : 1 088 liens, aucun cassé.
- [ ] Phase 5 — Aperçu : push de mobile-pro, URL, test:apercu, rapport ; STOP avant fusion

## 1. Fin de la phase 2
- [x] Lighthouse mobile mesuré sur la version déployée (médiane de 3) : /fr, /ar, /demo/boutique
  - 24 novembre 2026, maddev-site.vercel.app, Lighthouse 13.6.0 lancé depuis
    le poste (mesures bruitées) — performance /fr 88 · 68 · 73 → **73** ;
    /ar 72 · 90 · 88 → **88** ; /demo/boutique 97 · 91 · 82 → **91**.
    Accessibilité et bonnes pratiques 100 partout, SEO 100 (66 sur la démo,
    voulu : noindex).
- [ ] Si /fr ou /ar < 95 : ne précharger que les polices du premier écran (une graisse latine et une arabe pour le titre, une pour le texte), retirer les graisses inutilisées (grep avant), remesurer
  - Fait dans 101bb8c (non poussé : accès GitHub refusé, 403). Reste :
    pousser, vérifier les préchargements sur Vercel, remesurer.

## 2. Lancement
- [x] Page Confidentialité FR/AR (/fr/confidentialite, /ar/confidentialite), lien dans le pied de page. Contenu factuel uniquement, d'après le code : ce que le formulaire collecte, où ça va (email via Resend), durée de conservation à me demander, WhatsApp, absence de cookies publicitaires tant que le pixel n'est pas activé. Me montrer le texte avant d'écrire.
  - Fait à l'étape 10 de la section 0 (f5093c5) : texte validé, conservation 12 mois après le dernier échange.
- [ ] Me donner les étapes pour ajouter maddev.dev et www.maddev.dev au projet Vercel, avec les enregistrements DNS exacts
- [ ] Me donner les étapes Resend : vérification du domaine maddev.dev (enregistrements DNS), création de la clé
- [ ] Liste des variables à saisir sur Vercel (NEXT_PUBLIC_SITE_URL, RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL), sans valeur inventée
- [ ] Après mon « déployé » : test réel en production. Un envoi du formulaire en FR et un en AR (je confirme la réception), liens WhatsApp, 301, noindex des démos, https et redirection www
- [ ] Étapes pour Google Search Console : validation du domaine et envoi du sitemap

## 3. Pages dédiées (plan V2, partie C)
- [ ] /e-commerce : la calculatrice d'abord (un commit), puis le contenu ; titre, sous-titre et réponses de la FAQ à me faire valider avant d'écrire
- [ ] /applications
- [ ] Menu : Services, E-commerce, Applications, Méthode, Qui sommes-nous, Contact ; lisible sur mobile
- [ ] Accueil : bande « Vous vendez sur TikTok ou Instagram ? » vers /e-commerce, bande « Applications » vers /applications
- [ ] Métadonnées FR/AR et sitemap avec hreflang pour les deux pages

## 4. Configurateur et pixel (plan V2, partie D)
- [ ] Table de décision du configurateur (page-produit, inscriptions, logo-identite) à me montrer avant toute modification, puis mise en œuvre
- [ ] Pixel Meta seulement si NEXT_PUBLIC_META_PIXEL_ID existe, et seulement après la page Confidentialité (qui le mentionne alors)

## 5. Vérification finale (plan V2, partie E)
- [ ] Deux relectures de l'arabe de tous les nouveaux textes ; verifie:liens ; parcours Nadâ par script ; verifie:boutique
- [ ] Captures 390/1440 FR et AR : accueil, /services, /e-commerce, /applications, démo, admin
- [ ] Lighthouse mobile sur la version déployée ; rapport final (commits, scores, doutes)
