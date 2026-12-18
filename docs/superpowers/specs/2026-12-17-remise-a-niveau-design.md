# Remise à niveau de toylovers.club avant reprise des publications

Date : 2026-12-17

## Intention

Le site n'a pas bougé depuis septembre 2025 et le projet reprend : de nouvelles interviews vont être publiées. Avant d'ajouter du contenu, le site doit être sain : à jour et sans faille connue, correctement lisible par les moteurs de recherche, rapide, et débarrassé de ce qui ne sert plus.

Ce document décrit l'état visé. Il ne prescrit pas le découpage en tâches.

## État actuel (constaté dans le code)

- Next 15.4.4, React 19.1, Tailwind 4, Storybook 9, Vitest 3. `npm audit --omit=dev` signale des failles critiques sur `next`, dont une exécution de code à distance dans le protocole React Server Components.
- 13 interviews en MDX dans `src/data/`, rendues par `next-mdx-remote/rsc` sur `/interviews/[slug]`. La page d'accueil rend en entier l'interview la plus récente.
- Environ 400 photos dans `public/lovers/`, la plupart déjà réduites (ordre de grandeur : 1080 px de large, 100 Ko).
- Hébergement sur Vercel, sans forfait payant.

## Objectifs

1. Aucune faille critique ou haute dans les dépendances de production.
2. Toutes les dépendances sur leur dernière version majeure stable.
3. Chaque page a un seul canonical, correct, et toutes les interviews sont atteignables par de vrais liens HTML.
4. Une page `/interviews` liste toutes les interviews.
5. Les aperçus de partage (Open Graph, Twitter) fonctionnent sur toutes les pages.
6. Lighthouse mobile sur l'accueil, `/interviews` et une interview riche en images : CLS < 0,1, LCP < 2,5 s, score SEO de 100.
7. Le dépôt ne contient plus de fichiers ni de code inutilisés, et le README décrit le vrai projet, y compris la marche à suivre pour ajouter une interview.

## Hors périmètre

- Refonte visuelle. L'apparence des pages existantes ne change pas.
- Modification du texte ou des photos des interviews, hormis les deux corrections d'en-tête et de nom décrites au lot 2 et la suppression des photos non référencées décrite au lot 4.
- Changement de la politique envers les robots d'IA (ils restent bloqués dans `robots.ts`).
- Réécriture de l'historique git pour récupérer la place prise par les fichiers supprimés.
- Ajout de tests au-delà de ceux que Storybook exécute déjà.
- Page 404 personnalisée, internationalisation, changement d'hébergeur.
- Comportement du défilement fluide (Lenis), aujourd'hui actif sur l'accueil seulement : inchangé.

## À ne surtout pas faire

- Changer l'URL d'une interview existante.
- Perdre l'animation de transition entre pages, ou ignorer `prefers-reduced-motion`.
- Introduire une régression visuelle sur les interviews existantes.
- Casser Storybook : chaque story existante doit continuer à s'afficher.

## Contraintes

- Conventions de code de l'organisation : pas de commentaires superflus, pas de `any`, `type` plutôt qu'`interface`, organisation par domaine, pas de nouveau fichier baril, suppression du code mort, commits au format Conventional Commits.
- Règles Cursor du dépôt : noms de fichiers de composants en kebab-case, une story par composant.
- Une branche et une pull request par lot, dans l'ordre 1, 2, 3, 4. Rien n'est poussé directement sur `master`.

## Approches envisagées

### Page d'accueil

- **A. L'accueil devient la liste des interviews.** Supprime le contenu dupliqué et donne des liens vers tout, mais retire l'entrée directe dans une interview.
- **B. Accueil inchangé, nouvelle page `/interviews`.** Conserve l'expérience actuelle. Le doublon est traité par un canonical de l'accueil vers l'interview affichée, donc l'accueil ne se positionne pas pour lui-même.
- **C. Accueil inchangé, liste ajoutée en bas de page.** Plus petit changement, mais doublon intact et liste enfouie.

**Retenue : B**, choix de Vincent.

### Ampleur de la mise à jour

- **1. Correctifs seulement** (Next 15 corrigé, Storybook 9). Rapide, mais laisse une version majeure de retard partout.
- **2. Mise à jour complète** (Next 16, React 19.3, Storybook 11, Vitest 5). Plus de travail, risque concentré sur Storybook.
- **3. Next 16 sans Storybook.** Le plus léger, mais perd le catalogue de composants.

**Retenue : 2**, choix de Vincent, en deux temps : Next et React d'abord, Storybook et Vitest ensuite.

### Images

- **a. Garder `<img>`, avec dimensions et chargement différé.** Aucun service externe ni fichier en plus ; règle le décalage de mise en page ; le poids des photos ne change pas.
- **b. Variantes générées à la compilation avec `sharp`, servies via `srcset`.** Fichiers plus légers sur mobile, mais une étape de build à écrire et à maintenir.
- **c. `next/image` avec l'optimiseur de Vercel.** Le moins de code, mais dépend du quota gratuit, qui se remplit à chaque nouvelle interview.

**Retenue : a**, choix de Vincent. Le site n'a pas de forfait Vercel payant, ce qui écarte c.

## Lot 1 : mise à jour technique

État visé :

- `next`, `react`, `react-dom`, `eslint-config-next` et `@next/*` sur la dernière version stable de Next 16 et de React 19.
- Storybook 11 avec tous ses modules, Vitest 5 avec ses modules, Playwright à jour.
- Les autres dépendances sur leur dernière version stable : `next-mdx-remote`, `lucide-react`, `@vercel/analytics`, `lenis`, `swiper`, `sharp`, `tailwindcss`, types.
- Règle générale quand un outil ne suit pas encore : prendre la version la plus haute que la chaîne d'outils prend en charge. Elle vaut pour TypeScript (la 7 existe, mais `eslint-config-next` 16 n'accepte que les versions inférieures à 6.1) comme pour ESLint.
- `npm run lint` fonctionne sans `next lint`, supprimé dans Next 16 : il appelle ESLint directement, avec une configuration à plat native. ESLint reste en version 9 si `eslint-config-next` ne prend pas encore en charge la 10.
- Dépendances retirées car sans effet : `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react` (aucune page MDX n'est servie par ce biais ; `pageExtensions` et `mdxRs` disparaissent de `next.config.ts`), `rehype-pretty-code` et `shiki` (aucun bloc de code dans les articles).
- `tailwind.config.js` supprimé s'il n'est chargé par aucun `@config`.

Vérification : `npm run build`, `npm run lint`, `npm run build-storybook` et les tests Storybook via Vitest passent ; `npm audit --omit=dev` ne signale plus rien de critique ni de haut ; les 13 interviews et l'accueil s'affichent comme avant.

Avant toute modification, relever les scores Lighthouse mobile de l'accueil et d'une interview, pour servir de référence au lot 3.

Laissé au constructeur : l'ordre exact des montées de version et l'application des guides de migration officiels.

## Lot 2 : SEO

### Balises et métadonnées

- Adresse de référence du site : `https://www.toylovers.club`. La production redirige le domaine nu vers `www` (constaté au lot 1), alors que le code déclare le domaine nu partout. Le code s'aligne sur ce que le serveur sert, via une constante unique. Décision de Claude, à valider.

- `layout.tsx` ne contient plus de balises écrites à la main dans `<head>` : le canonical forcé vers l'accueil, le viewport et les balises dupliquées disparaissent au profit des exports `metadata` et `viewport`. `<Analytics />` passe dans `<body>`.
- Canonical de chaque interview : sa propre URL. Canonical de `/interviews` : sa propre URL. Canonical de l'accueil : l'URL de l'interview qu'elle affiche.
- Les mots-clés `keywords` sont retirés (ignorés par les moteurs).
- La vérification Google, aujourd'hui un texte d'exemple, est retirée tant qu'aucun vrai code n'est fourni.
- Les fonctions inutilisées de `src/lib/seo.ts` et `src/lib/mdx.ts` sont supprimées.

### En-têtes des fichiers MDX

- Le champ `instagram` de l'en-tête doit contenir l'identifiant réel du compte, car il sert à construire l'URL du profil. Quatre fichiers contiennent aujourd'hui un libellé (« Orion Pax », « Late Toy Show », « Visual Approach Photo », « OL Design »), ce qui produit des URL invalides. Ils sont corrigés avec l'identifiant présent dans les liens du corps de l'article : `dani_orion_pax`, `late_toy_show`, `visual_approach_photo`, `ol_design`.
- Dans `valzuji.mdx`, le titre affiché par `ArticleHeader` (« Alexandra Phoreau ») est corrigé en « Alexandra Wiame », pour concorder avec l'en-tête. Confirmé par Vincent.
- Ce sont les seules modifications autorisées dans les fichiers MDX.
- Le nom affiché sur `/interviews` est le champ `title` tel quel, y compris quand il ne contient qu'un prénom.

### Liens et navigation

- Le logo et les liens Précédent/Suivant sont de vrais `<a href>` présents dans le HTML servi (composant `Link`), plus des boutons.
- L'animation de transition actuelle (définie dans `globals.css`) est conservée, sans délai artificiel ni `console.log`. Le mécanisme est laissé au constructeur : prise en charge des View Transitions par Next 16, ou interception du clic sur le lien.
- Le compteur de la barre (« 13/13 interviews ») devient le lien vers `/interviews`. Cela évite d'ajouter un élément dans une barre déjà serrée sur mobile.
- La barre de navigation ne reçoit plus que le slug et le titre de chaque interview, au lieu du contenu complet des 13 articles.

### Page `/interviews`

- Composant serveur, générée statiquement.
- Liste toutes les interviews, de la plus récente à la plus ancienne. Pour chacune : première photo de couverture, nom du photographe, date de publication, le tout dans un lien vers l'interview.
- Un seul `<h1>`. Mise en page laissée au constructeur, dans le style existant (mêmes largeurs, même typographie), lisible sur mobile.
- Ajoutée au sitemap. L'accueil en est retirée, puisque son canonical pointe ailleurs.

### Partage social

- Image Open Graph par défaut (accueil et `/interviews`) générée par le code via `opengraph-image`, 1200 × 630, avec le logo et le nom du site. Les références à `og-image.jpg` et `twitter-image.jpg`, qui n'existent pas, disparaissent.
- Chaque interview garde sa première photo de couverture comme image de partage, avec ses dimensions réelles au lieu de 1200 × 630 déclarés à tort.

### Icônes et manifest

- Icônes déclarées par les conventions de fichiers de Next (`favicon.ico`, `icon`, `apple-icon`), manifest généré par `manifest.ts` avec le nom « Toy Lovers ». Les liens actuels vers des fichiers non servis disparaissent.

### Données structurées

- `Article` : l'auteur est l'organisation Toy Lovers, le photographe interviewé figure dans `about` en tant que `Person` avec son compte Instagram. Le logo de l'éditeur pointe vers une icône existante. L'extrait `articleBody` tronqué est retiré.
- `BreadcrumbList` : inchangé, il devient valide puisque `/interviews` existe.
- `ImageGallery` et `Organization` : inchangés.

### robots.txt

- La règle `Disallow: /_next/` est retirée : elle empêche Google de charger les styles et les scripts. Les autres exclusions vers des chemins inexistants et la directive `host` sont retirées aussi.
- Les blocages des robots d'IA sont conservés tels quels.

Vérification : le HTML servi de chaque type de page contient un seul canonical correct et des liens `<a>` vers les interviews voisines ; `/sitemap.xml`, `/robots.txt` et le manifest répondent ; les données structurées passent le test des résultats enrichis de Google ; score SEO Lighthouse de 100.

## Lot 3 : performance

- Les photos des articles restent servies par des balises `<img>`, sans l'optimiseur d'images de Vercel ni `next/image`. Composants concernés : `ArticleImage`, `ArticleMediasGrid`, `ArticleMediasShowcase`, `ImageSwiper`.
- Chaque `<img>` porte ses attributs `width` et `height`. Les dimensions sont lues à la compilation côté serveur à partir des fichiers de `public/`, puis transmises aux composants ; les fichiers MDX ne changent pas. `ImageSwiper` étant un composant client, c'est son parent serveur `ArticleSwiper` qui lit les dimensions.
- La première image visible de chaque page est chargée en priorité (`fetchpriority="high"`), les autres portent `loading="lazy"` et `decoding="async"`.
- La règle ESLint de Next qui interdit `<img>` est désactivée pour le projet, puisque ce choix est délibéré.
- Les vidéos ne préchargent que leurs métadonnées, ou rien quand une affiche (`poster`) existe.
- Poppins : seules les graisses réellement utilisées sont chargées.
- Les photos étant déjà légères (JPEG d'environ 1080 px et 100 Ko), le gain attendu vient de l'absence de décalage de mise en page et du chargement différé. Le poids de chaque photo ne change pas.

Si le seuil de LCP de l'objectif 6 n'est pas atteint à cause du poids des images, le signaler plutôt que d'introduire un autre mécanisme : la génération de variantes à la compilation serait alors un chantier à part.

Vérification : seuils de l'objectif 6 atteints, comparés au relevé du lot 1 ; aucune différence visuelle sur les interviews.

### Mesures

Le site est hébergé sur Vercel, sans forfait payant, avec un aperçu par pull request. Le relevé de référence se fait sur la production, les vérifications sur l'aperçu de chaque pull request.

## Lot 4 : nettoyage du dépôt

- `backup-images/` (409 fichiers, 74 Mo) est retiré du dépôt et ajouté à `.gitignore`, car le script d'optimisation y écrit ses sauvegardes.
- `public/video-demo.mp4` (37 Mo, référencé nulle part) est supprimé.
- Les fichiers de `public/lovers/` et `public/gear/` qu'aucun fichier de `src/` ne référence sont supprimés, dossiers entiers compris (environ 200 fichiers selon un premier décompte, à refaire). Demandé par Vincent. La recherche de références doit couvrir les fichiers MDX, les composants et les stories, et la liste des fichiers supprimés figure dans la pull request. Ils restent récupérables dans l'historique git.
- Composants sans aucun usage supprimés avec leurs stories : `animated-section`, `staggered-grid`, `transition-link`, `tight-packing-grid`, après vérification qu'ils sont bien inutilisés.
- `Button`, `Badge`, `Card` et `Input` sont conservés : aucun article ne les utilise, mais ils forment le catalogue Storybook.
- `README.md` réécrit : ce qu'est le site, comment le lancer, comment ajouter une interview (fichier MDX, champs d'en-tête, emplacement et optimisation des photos).
- `docs/prd.md` supprimé : il décrit un autre produit (une plateforme de design system).

Vérification : build et Storybook passent toujours ; aucune référence cassée vers un fichier supprimé.

## Décisions prises par Claude, à valider

- Canonical de l'accueil vers la dernière interview, et accueil retirée du sitemap (conséquence directe de l'option B).
- Compteur de la barre transformé en lien vers `/interviews`.
- Image de partage par défaut générée par le code plutôt que fournie.
- Auteur des données structurées : Toy Lovers, et non le photographe.
- Retrait des mots-clés et de la vérification Google factice.
- Suppression de `video-demo.mp4`, de `backup-images/`, de `docs/prd.md` et des quatre composants inutilisés.
- Seuils Lighthouse de l'objectif 6 (seuils « bons » des Core Web Vitals).
- Correction du champ `instagram` dans quatre en-têtes MDX.
- TypeScript et ESLint plafonnés à la version que les outils de Next prennent en charge.
