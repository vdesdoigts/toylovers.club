# Lot 3 : performance — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Les photos des articles ne décalent plus la mise en page et ne se chargent que lorsqu'elles approchent de l'écran, la première photo de chaque page est prioritaire, et le site ne charge que les graisses de police qu'il utilise.

**Architecture:** Les composants d'affichage restent de simples composants recevant `width` et `height` en props, donc utilisables tels quels dans Storybook. La lecture des dimensions se fait dans la couche MDX (`mdx-components.tsx`), côté serveur, avec `getImageDimensions` créé au lot 2. Les fichiers MDX ne changent pas. La photo prioritaire de chaque page est repérée dans le texte de l'article et préchargée par la page.

**Tech Stack:** Next.js 16 (App Router), React 19.3, TypeScript, sharp, Swiper, Storybook 11.

**Spec:** `docs/superpowers/specs/2026-12-17-remise-a-niveau-design.md` (section « Lot 3 : performance »).

## Global Constraints

- Branche `perf/lot-3-performance`. Elle part de `master` si le lot 2 y est fusionné, sinon de `feat/lot-2-seo`.
- Avant d'écrire du code Next, lire le guide concerné dans `node_modules/next/dist/docs/` (exigence de `AGENTS.md`).
- Photos en `<img>`, sans `next/image` ni optimiseur d'images de Vercel. Le poids de chaque photo ne change pas.
- Aucun fichier de `src/data/` ni de `public/` n'est modifié.
- Aucune différence visuelle sur les pages existantes, carrousels compris.
- Chaque story existante continue de s'afficher ; les composants d'affichage ne lisent jamais le disque.
- Pas de nouveaux fichiers de test. Chaque tâche se vérifie par des commandes lancées avant (échec attendu) et après le changement.
- Seuils visés (objectif 6 de la spec), Lighthouse mobile sur l'accueil, `/interviews` et une interview riche en images : CLS < 0,1 ; LCP < 2,5 s. Si le LCP n'est pas atteint à cause du poids des images, le signaler sans introduire d'autre mécanisme.
- Conventions : pas de commentaires superflus, pas de `any`, `type` plutôt qu'`interface` dans le code nouveau ou réécrit, pas de nouveau fichier baril, commits Conventional Commits.
- Serveur de vérification : `npm run build && (npx next start -p 3137 > /dev/null 2>&1 &)`, le port 3000 étant pris. `html() { curl -s "localhost:3137$1"; }`.
- `gh` n'est pas installé : la pull request s'ouvre depuis l'URL affichée par `git push`. Ne pousser qu'avec l'accord de Vincent.

## Review Focus

1. **Largeur des diapositives du carrousel.** Les diapositives ont une largeur automatique, déduite de l'image. Avec le chargement différé, une image pas encore chargée doit déjà occuper sa place grâce à `width` et `height`, sinon Swiper calcule de mauvaises positions. Test : tâche 1, étape 7.
2. **Photo introuvable.** Un chemin d'image erroné dans un futur article doit faire échouer le build avec le nom du fichier, pas produire une page cassée. Test : tâche 1, étape 8.
3. **Photo pivotée par EXIF.** Les dimensions annoncées doivent être celles de l'image telle qu'affichée (`public/lovers/suppaduppa666/*.JPG` viennent d'un téléphone). Test : tâche 1, étape 7.
4. **Vidéo dans un carrousel.** Une diapositive `.mp4` n'a pas de dimensions lisibles par `sharp` et ne doit pas faire échouer le build. Test : tâche 1, étape 7.
5. **Graisse de police manquante.** Si un texte en Poppins utilise une graisse retirée, le navigateur la simule : le rendu change sans erreur. Test : tâche 3, étape 1.

---

### Task 1 : dimensions et chargement différé des photos

**Files:**
- Modify: `src/lib/media.ts`
- Modify: `src/components/mdx-components/mdx-components.tsx`
- Modify: `src/components/organisms/article-image/article-image.tsx`
- Modify: `src/components/organisms/article-medias-grid/article-medias-grid.tsx` et sa story
- Modify: `src/components/organisms/article-medias-showcase/article-medias-showcase.tsx` et sa story
- Modify: `src/components/organisms/article-swiper/article-swiper.tsx` et sa story
- Modify: `src/components/organisms/image-swiper/image-swiper.tsx` et sa story
- Create: `src/components/organisms/article-image/article-image.stories.tsx` (le composant n'en a pas)

**Interfaces:**
- Consumes : `getImageDimensions(src: string): Promise<ImageDimensions>` de `src/lib/media.ts` (lot 2).
- Produces, dans `src/lib/media.ts` :
  - `export function isVideo(src: string): boolean` — vrai pour `.mp4` et `.webm`
  - `export async function withDimensions<T>(items: T[], getSrc: (item: T) => string): Promise<Array<T & Partial<ImageDimensions>>>` — ajoute `width` et `height` à chaque élément dont la source n'est pas une vidéo
- Props des composants d'affichage (aucun ne lit le disque) :
  - `ArticleImage` : `{ src: string; caption: string; width: number; height: number; className?: string }`
  - `ArticleMediasGrid`, `ArticleMediasShowcase` : `images: { src: string; alt: string; width: number; height: number }[]`
  - `ImageSwiper`, `ArticleSwiper` : chaque diapositive gagne `width?: number; height?: number`
- Dans `mdx-components.tsx`, les entrées `ArticleImage`, `ArticleMediasGrid`, `ArticleMediasShowcase` et `ArticleSwiper` de `mdxComponents` deviennent des composants serveur asynchrones qui reçoivent les props écrites dans le MDX (sans dimensions), les complètent avec `getImageDimensions` ou `withDimensions`, puis rendent le composant d'affichage.

- [ ] **Step 1: Constater l'échec**

```bash
for slug in $(ls src/data | sed 's/\.mdx$//'); do
  H=$(html /interviews/$slug)
  echo "$slug imgs=$(echo "$H" | grep -o '<img [^>]*>' | wc -l | tr -d ' ') sans_dimensions=$(echo "$H" | grep -o '<img [^>]*>' | grep -vc 'width="[0-9]*" height="[0-9]*"') lazy=$(echo "$H" | grep -o '<img [^>]*>' | grep -c 'loading="lazy"')"
done
```

Attendu avant : `sans_dimensions` égal à `imgs` et `lazy=0` partout. Conserver cette sortie : la colonne `imgs` sert de référence.

- [ ] **Step 2: `isVideo` et `withDimensions`** dans `src/lib/media.ts`. `ImageSwiper` utilise `isVideo` à la place de son test `includes(".mp4")`.

- [ ] **Step 3: Composants d'affichage**

- `ArticleImage`, `ArticleMediasGrid`, `ArticleMediasShowcase` : chaque `<img>` reçoit `width`, `height`, `loading="lazy"` et `decoding="async"`. Les classes ne changent pas ; ajouter `h-auto` là où l'image a `w-full` sans hauteur fixée (`ArticleImage`, `ArticleMediasShowcase`), pour que l'attribut `height` ne fige pas la hauteur.
- `ImageSwiper` : chaque `<img>` reçoit `width` et `height` quand ils sont fournis, `decoding="async"`, et `loading="lazy"` sauf pour la première diapositive (`loading="eager"`).
- `ArticleSwiper` importe `ImageSwiper` depuis son fichier, plus depuis `@/components`.

- [ ] **Step 4: Couche MDX**

Écrire les quatre composants asynchrones dans `mdx-components.tsx` et les brancher dans `mdxComponents`. Le reste de l'objet ne change pas.

- [ ] **Step 5: Stories**

Ajouter `width` et `height` aux données des stories concernées (les vraies dimensions des fichiers utilisés ; `sips -g pixelWidth -g pixelHeight <fichier>` les donne). Créer la story d'`ArticleImage` (une story `Default`).

- [ ] **Step 6: Vérifier le HTML**

Relancer l'étape 1. Attendu : `imgs` identique à la référence pour les 13 interviews, `sans_dimensions=0` partout, `lazy` égal à `imgs` moins le nombre de carrousels de la page (une image immédiate par carrousel).

```bash
npx tsc --noEmit && npm run lint && npx vitest run
```

Attendu : 0 erreur ; toutes les stories passent.

- [ ] **Step 7: Vérifier dans un navigateur**

Script Playwright jetable (Chromium sans interface, hors dépôt), en 1280 × 900 et 390 × 844, sur `/interviews/valzuji`, `/interviews/suppaduppa666` et `/interviews/visualapproachphotography` :

- Pour chaque `<img>` chargée : le rapport `naturalWidth / naturalHeight` est égal au rapport des attributs `width / height` à 1 % près (couvre les photos pivotées par EXIF).
- Dans chaque carrousel, avant tout défilement : la largeur affichée de chaque diapositive image vaut sa hauteur affichée multipliée par `width / height`, à 2 px près, y compris pour les images pas encore chargées.
- Clic sur « Next slide » jusqu'à la dernière diapositive : le compteur « n of N » suit, et la dernière image est entièrement visible.
- La diapositive vidéo de Valzuji est présente et a une largeur non nulle.
- Captures d'écran du haut de page et du premier carrousel, en local et sur `https://www.toylovers.club` : identiques.

- [ ] **Step 8: Vérifier l'échec sur photo introuvable**

Copier `src/data/monsterlaut.mdx` en `src/data/zz-test.mdx`, y remplacer un chemin d'image par `/lovers/inexistant.jpg`, lancer `npm run build`.

Attendu : le build échoue et le message nomme `inexistant.jpg`. Supprimer `zz-test.mdx`, reconstruire, vérifier que `git status` est propre.

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "perf(images): set dimensions and lazy loading on article photos"
```

---

### Task 2 : photo prioritaire et vidéos

**Files:**
- Modify: `src/lib/media.ts`
- Modify: `src/app/page.tsx`
- Modify: `src/app/interviews/[slug]/page.tsx`
- Modify: `src/components/organisms/image-swiper/image-swiper.tsx`
- Modify: `src/components/organisms/article-video/article-video.tsx`

Guide : chercher `preload` dans `node_modules/next/dist/docs/app/` pour la façon recommandée d'émettre un préchargement depuis un composant serveur.

**Interfaces:**
- Produces, dans `src/lib/media.ts` : `export function findFirstImage(content: string): string | undefined` — renvoie le premier chemin `/lovers/….(jpg|jpeg|png|webp)` (insensible à la casse) rencontré dans le texte MDX, ou `undefined`.

- [ ] **Step 1: Constater l'échec**

```bash
html /interviews/valzuji | grep -o '<link rel="preload" as="image"[^>]*>'
html /interviews/valzuji | grep -o '<video[^>]*>'
```

Attendu avant : aucun préchargement d'image ; une vidéo sans attribut `preload`.

- [ ] **Step 2: Préchargement de la première photo**

Les deux pages (`page.tsx` de l'accueil et de l'interview) appellent `findFirstImage(content)` et, si une photo est trouvée, émettent `<link rel="preload" as="image" fetchpriority="high">` vers elle, par l'API de préchargement de `react-dom`.

- [ ] **Step 3: Vidéos**

- `ImageSwiper` : `preload="none"` quand la diapositive a un `poster`, `preload="metadata"` sinon.
- `ArticleVideo` : `preload="metadata"`.

- [ ] **Step 4: Vérifier**

```bash
for p in / /interviews/valzuji /interviews/visualapproachphotography; do
  echo "$p $(html $p | grep -o '<link rel="preload" as="image"[^>]*>') | $(html $p | grep -o '<video[^>]*>' | grep -o 'preload="[^"]*"' | tr '\n' ' ')"
done
grep -o '/lovers/[^"]*' src/data/valzuji.mdx | head -1
```

Attendu : un seul préchargement d'image par page, avec `fetchPriority="high"`, vers la première photo de l'article (pour Valzuji, celle qu'affiche la dernière commande ; pour `/`, la première photo de l'interview la plus récente) ; `preload="metadata"` pour la vidéo de Valzuji, `preload="none"` pour les deux vidéos de Visual Approach, qui ont une affiche.

Dans un navigateur : la photo préchargée est bien la première image demandée par la page, et les vidéos se lisent au clic.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "perf(media): preload the first photo and defer video loading"
```

---

### Task 3 : graisses de police

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Relever les graisses réellement utilisées**

Script Playwright jetable sur `/`, `/interviews`, `/interviews/valzuji`, `/interviews/chezpics66` et `/page-inexistante`, en 1280 et 390 px : pour chaque élément contenant du texte dont la police calculée commence par Poppins, relever `font-weight`. Compter aussi les fichiers `.woff2` préchargés dans le `<head>` :

```bash
html /interviews/valzuji | grep -o '<link rel="preload"[^>]*woff2[^>]*>' | wc -l
```

Attendu avant : plusieurs fichiers préchargés pour six graisses déclarées (300 à 800). Noter l'ensemble des graisses relevées par le script.

- [ ] **Step 2: Réduire**

Dans `layout.tsx`, `weight` ne garde que les graisses relevées à l'étape 1.

- [ ] **Step 3: Vérifier**

Relancer le script et le décompte. Attendu : les mêmes graisses calculées qu'avant sur les mêmes éléments, moins de fichiers préchargés, et des captures d'écran de `/interviews/valzuji` et `/interviews` identiques avant et après.

- [ ] **Step 4: Commit**

```bash
git commit -am "perf(fonts): load only the poppins weights in use"
```

---

### Task 4 : règle de lint sur `<img>`

**Files:**
- Modify: `eslint.config.mjs`

- [ ] **Step 1: Constater**

Run: `npm run lint`
Attendu avant : des avertissements `@next/next/no-img-element`.

- [ ] **Step 2: Désactiver la règle**

Ajouter à la configuration un bloc `rules: { "@next/next/no-img-element": "off" }`, précédé d'un commentaire d'une ligne : le site sert ses photos sans l'optimiseur d'images de Vercel.

- [ ] **Step 3: Vérifier**

Run: `npm run lint`
Attendu : 0 erreur, plus aucun avertissement `no-img-element`.

- [ ] **Step 4: Commit**

```bash
git commit -am "chore(lint): allow img elements"
```

---

### Task 5 : mesures et pull request

- [ ] **Step 1: Rejouer toutes les commandes**

```bash
rm -rf .next && npm run build && npm run lint && npx tsc --noEmit && npm run build-storybook && npx vitest run
```

Attendu : tout passe.

- [ ] **Step 2: Lighthouse**

Lighthouse mobile, catégories performance et SEO, trois passes par page, sur `/`, `/interviews` et `/interviews/brightstatusmedia` (19 photos), en local. Garder la médiane. Attendu : CLS < 0,1 ; SEO à 100. Noter le LCP, le poids total et le nombre de requêtes d'images au chargement initial.

Les mesures locales n'ont ni CDN ni latence réseau réelle : le LCP local ne prouve pas l'objectif. Ajouter les résultats à `docs/superpowers/lighthouse-reference.md` en le précisant, à côté du relevé de production du lot 1 (accueil : LCP 3,5 s, 2 567 Kio).

- [ ] **Step 3: Poids au chargement initial**

Script Playwright : sur `/interviews/brightstatusmedia` en 390 × 844, sans défilement, compter les images téléchargées et leur poids total ; comparer avec `https://www.toylovers.club/interviews/brightstatusmedia`. Attendu : nettement moins d'images et d'octets en local.

- [ ] **Step 4: Commit, pousser, pull request**

Ne pousser qu'avec l'accord de Vincent. Titre : `perf: image dimensions, lazy loading and lighter fonts`. Corps : ce qui change, mesures avant et après, écarts par rapport au plan, et ce qui reste à mesurer sur l'aperçu Vercel (LCP mobile des trois pages, à comparer au seuil de 2,5 s).
