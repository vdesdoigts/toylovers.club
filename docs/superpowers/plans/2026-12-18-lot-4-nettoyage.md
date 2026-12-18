# Lot 4 : nettoyage du dépôt — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Le dépôt ne contient plus de fichiers ni de code inutilisés, le README décrit le vrai projet et explique comment ajouter une interview, et un futur article ne peut pas tomber dans les deux pièges relevés à la relecture du lot 3.

**Architecture:** Aucune fonctionnalité nouvelle. Les suppressions sont décidées par un inventaire reproductible (un fichier de `public/` est gardé si son chemin public apparaît dans `src/`), et chaque suppression est suivie d'un contrôle que plus rien ne pointe vers un fichier absent.

**Tech Stack:** Next.js 16, React 19.3, TypeScript, sharp, Storybook 11.

**Spec:** `docs/superpowers/specs/2026-12-17-remise-a-niveau-design.md` (section « Lot 4 : nettoyage du dépôt »), complétée par deux points mineurs de la relecture du lot 3, que Vincent a accepté d'inclure ici.

## Global Constraints

- Branche `chore/lot-4-nettoyage`. Elle part de `master` si le lot 3 y est fusionné, sinon de `perf/lot-3-performance`.
- Avant d'écrire du code Next, lire le guide concerné dans `node_modules/next/dist/docs/` (exigence de `AGENTS.md`).
- Pas de réécriture de l'historique git : les fichiers supprimés restent récupérables dans l'historique.
- Aucun fichier de `src/data/` n'est modifié. Aucune photo référencée par un article ou une story n'est supprimée.
- Aucune différence visuelle sur le site. Chaque story restante continue de s'afficher.
- `Button`, `Badge`, `Card` et `Input` sont conservés. `.cursor/` n'est pas touché.
- Pas de nouveaux fichiers de test. Chaque tâche se vérifie par des commandes.
- Conventions : pas de commentaires superflus, pas de `any`, `type` plutôt qu'`interface` dans le code nouveau ou réécrit, pas de nouveau fichier baril, commits Conventional Commits.
- Le README est écrit en anglais, comme le site et le README actuel.
- Serveur de vérification : `npm run build && (npx next start -p 3137 > /dev/null 2>&1 &)`, le port 3000 étant pris.
- `gh` n'est pas installé : la pull request s'ouvre depuis l'URL affichée par `git push`. Ne pousser qu'avec l'accord de Vincent.

## Review Focus

1. **Photo supprimée à tort.** Un fichier référencé par un chemin que l'inventaire ne voit pas (casse différente, chemin construit dans le code) serait supprimé et laisserait une image cassée. Test : tâche 3, étape 4.
2. **Story sans média.** Les stories d'`ArticleVideo` pointent vers `/video-demo.mp4`, qui est supprimé : elles doivent pointer vers une vidéo existante. Test : tâche 3, étape 4.
3. **Article commençant par une grille.** La première photo d'un article doit être prioritaire quel que soit le composant qui la contient. Test : tâche 1, étape 4.
4. **Vidéo `.webm` ou `.MP4`.** Serveur et navigateur doivent reconnaître une vidéo de la même façon. Test : tâche 1, étape 4.
5. **Marche à suivre du README.** Quelqu'un qui la suit à la lettre doit obtenir une interview qui se construit et s'affiche. Test : tâche 4, étape 3.

---

### Task 1 : robustesse pour les futurs articles

**Files:**
- Create: `src/lib/image-dimensions.ts`
- Modify: `src/lib/media.ts`
- Modify: `src/components/mdx-components/mdx-components.tsx`
- Modify: `src/components/organisms/image-swiper/image-swiper.tsx`
- Modify: `src/components/organisms/article-medias-grid/article-medias-grid.tsx` et sa story
- Modify: `src/components/organisms/article-medias-showcase/article-medias-showcase.tsx`
- Modify: `src/app/interviews/page.tsx`, `src/app/interviews/[slug]/page.tsx`, `src/app/page.tsx` (imports)

**Interfaces:**
- `src/lib/image-dimensions.ts` (réservé au serveur, importe `sharp`) reçoit `ImageDimensions`, `getImageDimensions` et `withDimensions`, déplacés tels quels depuis `media.ts`.
- `src/lib/media.ts` ne garde que des fonctions pures, importables par un composant client : `isVideo(src: string): boolean` et `findFirstImage(content: string): string | undefined`.
- `ArticleMediasGrid` et `ArticleMediasShowcase` : chaque image gagne `isPriority?: boolean`.

- [ ] **Step 1: Constater l'échec**

Créer deux articles temporaires à partir de `src/data/monsterlaut.mdx` :

- `src/data/zz-grid.mdx` : insérer, juste après `</ArticleHeader>` ou la balise fermante de l'en-tête, un `<ArticleMediasGrid images={[…]} />` de trois photos existantes de `public/lovers/monsterlaut/`.
- `src/data/zz-webm.mdx` : remplacer l'image de la deuxième diapositive du premier carrousel par `/lovers/valzuji/valzuji_0.webm`.

Construire, puis :

```bash
html() { curl -s "localhost:3137$1"; }
html /interviews/zz-grid | grep -o '<img [^>]*>' | head -1 | grep -o 'loading="[^"]*"'
html /interviews/zz-webm | grep -c 'valzuji_0.webm'
html /interviews/zz-webm | grep -o '<img[^>]*valzuji_0.webm[^>]*>' | wc -l
```

Attendu avant : `loading="lazy"` pour la première photo de la grille ; la vidéo `.webm` rendue comme une balise `<img>` (dernier compteur à `1`).

- [ ] **Step 2: Séparer les fonctions pures de la lecture de fichiers**

Créer `image-dimensions.ts`, y déplacer les trois exports, mettre à jour les imports. `ImageSwiper` remplace son test `includes(".mp4")` par `isVideo` de `media.ts`.

- [ ] **Step 3: Priorité dans les grilles et les vitrines**

Dans `mdx-components.tsx`, les versions mesurées de la grille et de la vitrine reçoivent `priorityImage` par `createMdxComponents`, comme le carrousel, et marquent `isPriority` l'image dont le chemin correspond. Les deux composants d'affichage appliquent alors `loading="eager"` et `fetchPriority="high"` à cette image, `loading="lazy"` aux autres. Remplacer le type `MediaListProps` par un type d'images partagé, plus lisible. Supprimer `architectureImages`, inutilisé, de la story de la grille.

- [ ] **Step 4: Vérifier**

Reconstruire et relancer l'étape 1. Attendu : `loading="eager"` avec `fetchPriority="high"` pour la première photo de la grille, et un seul préchargement d'image dans le `<head>` de `/interviews/zz-grid` ; `0` balise `<img>` pour le `.webm`, qui apparaît dans une balise `<video>`.

Supprimer les deux articles temporaires, reconstruire, puis :

```bash
git status --short
npx tsc --noEmit && npm run lint && npx vitest run
```

Attendu : seuls les fichiers de la tâche sont modifiés ; 0 erreur ; toutes les stories passent. Sur les 13 interviews et l'accueil, toujours exactement une image `fetchPriority="high"` par page.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "fix(media): prioritise the first photo in any component and detect videos consistently"
```

---

### Task 2 : composants inutilisés

**Files:**
- Delete: `src/components/ui/animated-section.tsx`, `src/components/ui/staggered-grid.tsx` (le dossier `ui/` disparaît)
- Delete: `src/components/organisms/tight-packing-grid/` (composant et story)

- [ ] **Step 1: Confirmer qu'ils sont inutilisés**

```bash
grep -rn "animated-section\|AnimatedSection\|staggered-grid\|StaggeredGrid\|tight-packing-grid\|TightPackingGrid" src | grep -v "^src/components/ui/\|^src/components/organisms/tight-packing-grid/"
```

Attendu : aucune ligne. Si une ligne apparaît, garder le composant concerné et le signaler.

- [ ] **Step 2: Supprimer** avec `git rm -r`.

- [ ] **Step 3: Vérifier**

```bash
npx tsc --noEmit && npm run lint && npx vitest run
grep -rn "next/image" src
```

Attendu : 0 erreur ; toutes les stories restantes passent ; plus aucun import de `next/image`.

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove unused components"
```

---

### Task 3 : fichiers inutilisés

**Files:**
- Delete: `backup-images/` (409 fichiers suivis)
- Delete: `public/video-demo.mp4`
- Delete: les fichiers de `public/lovers/` et `public/gear/` que rien ne référence (207 au dernier inventaire, 33,6 Mo ; dossiers entiers pour `gear`, `duaneshootstoys`, `prehistoricpat`, `sugar-check`)
- Modify: `.gitignore`
- Modify: `src/components/organisms/article-video/article-video.stories.tsx`, `src/components/templates/article-page/article-page.stories.tsx`

- [ ] **Step 1: Repointer les stories vidéo**

Remplacer les quatre occurrences de `/video-demo.mp4` par `/lovers/valzuji/valzuji_0.mp4`.

- [ ] **Step 2: Refaire l'inventaire**

Script jetable, hors dépôt : lister chaque fichier de `public/` (hors `.DS_Store`) et le déclarer référencé si son chemin public (le chemin sans le préfixe `public`) apparaît tel quel dans au moins un fichier `.mdx`, `.ts`, `.tsx` ou `.css` de `src/`. Refaire la même recherche sans tenir compte de la casse : tout fichier référencé seulement de cette façon est gardé et signalé. Écrire la liste des fichiers non référencés dans un fichier texte, à joindre à la pull request.

Attendu : environ 207 fichiers non référencés plus `public/video-demo.mp4` ; les deux icônes `android-chrome-*.png` sont référencées.

- [ ] **Step 3: Supprimer**

`git rm` de chaque fichier de la liste, `git rm -r backup-images`. Ajouter `/backup-images` à `.gitignore` : `scripts/optimize-images.js` y écrit ses sauvegardes.

- [ ] **Step 4: Vérifier qu'aucun média n'est cassé**

Reconstruire. Script jetable : pour l'accueil, `/interviews` et les 13 interviews, extraire toutes les valeurs `src`, `poster` et `href` commençant par `/lovers/` ou `/gear/`, images préchargées et `og:image` compris, et vérifier que le fichier existe dans `public/`. Même contrôle sur chaque chemin `/lovers/…` ou `/gear/…` trouvé dans les stories.

Attendu : 0 fichier manquant. Le nombre de balises `<img>` et `<video>` de chaque interview est inchangé.

```bash
npx vitest run && npm run build-storybook
du -sh public
git count-objects -vH | grep size-pack
```

Attendu : toutes les stories passent ; `public/` autour de 34 Mo (104 Mo avant). La taille de `.git` ne baisse pas, puisque l'historique est conservé.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: remove unreferenced media and image backups"
```

---

### Task 4 : README et documentation obsolète

**Files:**
- Modify: `README.md` (réécrit)
- Delete: `docs/prd.md`
- Modify: `scripts/README.md` (seulement si une information y est devenue fausse)

- [ ] **Step 1: Vérifier le script d'optimisation**

Lire `scripts/optimize-images.js` et `scripts/README.md`. Copier trois photos dans un dossier temporaire hors dépôt et y lancer le script si celui-ci accepte un dossier cible ; sinon, vérifier seulement qu'il se charge sans erreur avec `sharp` 0.35 et le dire dans la pull request. Ne jamais le lancer sur `public/lovers/` dans ce lot.

- [ ] **Step 2: Réécrire `README.md`**

Sections, dans cet ordre :

1. **Toy Lovers** : ce qu'est le site en deux phrases (interviews de photographes de jouets, `https://www.toylovers.club`), et la pile technique en une ligne.
2. **Getting started** : `npm install`, `npm run dev`, `npm run build`, `npm run lint`, `npm run storybook`, `npx vitest run`.
3. **Project structure** : `src/data/` (une interview par fichier MDX), `src/app/` (accueil, `/interviews`, `/interviews/[slug]`), `src/components/`, `src/lib/`, `public/lovers/<photographe>/`.
4. **Adding an interview** : la marche à suivre complète.
   - Créer `src/data/<slug>.mdx` ; le slug devient l'URL `/interviews/<slug>`.
   - En-tête : `title` (nom du photographe), `instagram` (identifiant du compte, sans `@` ni espace), `description`, `quote`, `publishedAt` (`YYYY-MM-DD`), `covers` (liste de `{ src, alt }` ; la première sert d'image de partage et de vignette sur `/interviews`).
   - Photos dans `public/lovers/<slug>/`, référencées par leur chemin public (`/lovers/<slug>/photo.jpg`), puis `npm run optimize-images`.
   - Composants disponibles dans le MDX, chacun avec ses props et un exemple court : `ArticleHeader`, `ArticleSwiper`, `ArticleBody`, `ArticleBlockquote`, `ArticleImage`, `ArticleMediasGrid`, `ArticleMediasShowcase`, `ArticleVideo`.
   - Ce qui se met à jour tout seul : l'accueil affiche l'interview dont `publishedAt` est le plus récent, `/interviews`, le sitemap, la barre de navigation, les dimensions des photos.
   - Pièges : un chemin de photo erroné fait échouer le build en nommant le fichier ; une prop MDX ne peut pas contenir d'identifiant comme `process`, `fs`, `module`, `global` ou `http`, bloqués par `next-mdx-remote`.
5. **Deployment** : Vercel, un aperçu par pull request ; les photos sont servies en `<img>`, sans optimiseur d'images.

Les props documentées sont relevées dans les composants, pas de mémoire.

- [ ] **Step 3: Suivre la marche à suivre**

En ne lisant que le README, créer `src/data/zz-readme-test.mdx` avec une photo existante et au moins un `ArticleHeader`, un `ArticleSwiper`, un `ArticleBody` et un `ArticleImage`. Construire.

Attendu : le build passe ; `/interviews/zz-readme-test` répond 200 et affiche les quatre blocs ; l'interview apparaît sur `/interviews`. Corriger le README si une étape manque. Supprimer le fichier de test, reconstruire, vérifier que `git status` ne montre que les fichiers de la tâche.

- [ ] **Step 4: Supprimer `docs/prd.md`**, qui décrit un autre produit.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "docs: rewrite readme and remove obsolete prd"
```

---

### Task 5 : vérification d'ensemble et pull request

- [ ] **Step 1: Rejouer toutes les commandes depuis une installation propre**

```bash
rm -rf node_modules .next storybook-static && npm ci
npm run build && npm run lint && npx tsc --noEmit && npm run build-storybook && npx vitest run
npm audit --omit=dev
```

Attendu : tout passe ; aucune faille critique ni haute.

- [ ] **Step 2: Contrôle de toutes les pages**

Accueil, `/interviews` et les 13 interviews : code 200, un canonical, un `og:image`, un `<h1>`, mêmes nombres de `<img>` et `<video>` qu'avant ce lot, et 0 média manquant (script de la tâche 3). Captures d'écran de `/interviews/valzuji` et `/interviews` identiques à celles d'avant ce lot.

- [ ] **Step 3: Commit, pousser, pull request**

Ne pousser qu'avec l'accord de Vincent. Titre : `chore: remove unused files and document how to add an interview`. Corps : ce qui est supprimé avec les volumes, la liste des fichiers de `public/` supprimés (ou un lien vers elle), résultats des vérifications, et le rappel que les fichiers restent récupérables dans l'historique git.
