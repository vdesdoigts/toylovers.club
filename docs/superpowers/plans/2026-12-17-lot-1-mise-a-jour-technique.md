# Lot 1 : mise à jour technique — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Amener toylovers.club sur Next 16, React 19.3, Storybook 11 et Vitest 5, sans faille critique ni haute en production, sans changer ce que le site affiche.

**Architecture:** Aucune nouvelle fonctionnalité. On retire d'abord les dépendances sans effet, puis on monte le socle (Next, React, lint), puis les bibliothèques du site, puis l'outillage Storybook. Chaque tâche laisse le site constructible et se termine par un commit.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind 4, next-mdx-remote, Storybook, Vitest, ESLint, npm.

**Spec:** `docs/superpowers/specs/2026-12-17-remise-a-niveau-design.md` (section « Lot 1 : mise à jour technique »). Les lots 2, 3 et 4 auront chacun leur plan.

## Global Constraints

- Branche `chore/lot-1-mise-a-jour-technique`, créée depuis `master`. Rien n'est poussé sur `master`.
- Commits au format Conventional Commits.
- Versions visées : dernière version stable de Next 16, React 19, Storybook 11, Vitest 5 ; dernière version stable pour toutes les autres dépendances.
- Quand un outil ne suit pas encore, prendre la version la plus haute que la chaîne d'outils accepte : TypeScript reste sous 6.1 (limite de `eslint-config-next` 16), ESLint reste en 9 si `eslint-config-next` ne prend pas la 10 en charge.
- Aucun changement visible sur le site. Aucune URL ne change. Aucun fichier de `src/data/` ni de `public/` n'est modifié dans ce lot.
- Le mécanisme de transition entre pages (`src/lib/use-view-transitions.ts`) n'est pas modifié dans ce lot : il relève du lot 2.
- Conventions de code : pas de commentaires superflus, pas de `any`, suppression du code mort.
- Chaque story Storybook existante doit continuer à s'afficher.
- `gh` n'est pas installé sur la machine : la pull request s'ouvre depuis l'URL que `git push` affiche.

## Review Focus

Ce que les commandes de vérification ne détectent pas d'elles-mêmes et qui a le plus de chances de casser :

1. **Contenu MDX vidé en silence.** Les articles passent des expressions JavaScript en props (`images={[...]}`, `description={<p>…</p>}`). `next-mdx-remote` 6 peut bloquer ces expressions par défaut : le build passe, mais les galeries et les en-têtes disparaissent. Test : tâche 4, étape 3.
2. **Version de Node.** Next 16 exige une version récente de Node, en local comme dans les réglages du projet Vercel. Test : tâche 3, étape 1.
3. **Transitions entre pages.** Le hook maison s'appuie sur `router.push` dans `document.startViewTransition`. Une montée de version majeure peut le casser sans erreur de build. Test : tâche 6, étape 3.
4. **Styles Tailwind.** Next 16 construit avec Turbopack par défaut, et `tailwind.config.js` est supprimé. Une page sans styles se construit quand même. Test : tâche 2, étape 5 et tâche 3, étape 6.
5. **Icônes `lucide-react`.** Le passage à la version 1 peut renommer des exports. Seuls `ChevronLeft` et `ChevronRight` sont utilisés, dans `navigation-links.tsx`. Test : tâche 4, étape 2.

---

### Task 1 : branche et état de référence

**Files:**
- Create: `docs/superpowers/lighthouse-reference.md`

**Interfaces:**
- Produces: la branche `chore/lot-1-mise-a-jour-technique` ; le fichier de référence Lighthouse que le lot 3 comparera.

- [ ] **Step 1: Créer la branche**

```bash
git switch -c chore/lot-1-mise-a-jour-technique
```

- [ ] **Step 2: Relever l'état actuel des quatre commandes**

```bash
npm ci
npm run build
npm run lint
npm run build-storybook
npx vitest run
```

Noter pour chacune si elle passe ou échoue aujourd'hui. Une commande qui échoue déjà sur `master` n'est pas une régression de ce lot, mais doit passer à la fin de la tâche 6.

- [ ] **Step 3: Relever Lighthouse mobile sur la production**

```bash
npx lighthouse https://toylovers.club --form-factor=mobile --only-categories=performance,seo --output=json --output-path=/tmp/lh-home.json --quiet
npx lighthouse https://toylovers.club/interviews/valzuji --form-factor=mobile --only-categories=performance,seo --output=json --output-path=/tmp/lh-valzuji.json --quiet
```

Écrire dans `docs/superpowers/lighthouse-reference.md`, pour chaque URL : date, score performance, score SEO, LCP, CLS. Si Chrome est indisponible, le signaler dans le fichier et demander à Vincent de lancer les deux mesures.

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/lighthouse-reference.md
git commit -m "docs: record lighthouse baseline before upgrade"
```

---

### Task 2 : retirer les dépendances sans effet

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `next.config.ts`
- Modify: `src/app/page.tsx`
- Modify: `src/app/interviews/[slug]/page.tsx`
- Delete: `tailwind.config.js`

- [ ] **Step 1: Désinstaller**

```bash
npm uninstall @next/mdx @mdx-js/loader @mdx-js/react rehype-pretty-code shiki
```

- [ ] **Step 2: Réduire `next.config.ts`**

Le fichier n'exporte plus qu'un `NextConfig` vide : plus de `createMDX`, plus de `pageExtensions`, plus de `experimental.mdxRs`.

- [ ] **Step 3: Retirer `rehypePrettyCode` des deux pages**

Dans `src/app/page.tsx` et `src/app/interviews/[slug]/page.tsx` : supprimer l'import et la prop `options` de `MDXRemote`. Il reste `source` et `components`.

- [ ] **Step 4: Supprimer `tailwind.config.js`**

Vérifier d'abord qu'aucun fichier CSS ne le charge :

```bash
grep -rn "@config" src .storybook
```

Attendu : aucune ligne. Si une ligne apparaît, garder le fichier et le signaler.

- [ ] **Step 5: Vérifier**

```bash
npm run build && npm run start &
sleep 5
curl -s localhost:3000/interviews/valzuji | grep -c "/lovers/valzuji/"
curl -s localhost:3000/interviews/valzuji | grep -o '<link rel="stylesheet"[^>]*>' | head -1
kill %1
```

Attendu : un nombre supérieur à 0 pour les photos, et une balise de feuille de style. Ouvrir la page dans un navigateur et confirmer que la mise en page et la police sont inchangées.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore(deps): remove unused mdx and syntax highlighting packages"
```

---

### Task 3 : Next 16, React 19.3 et lint

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `eslint.config.mjs`
- Modify: `tsconfig.json`, `next-env.d.ts` (si la montée de version les régénère)

**Interfaces:**
- Produces: le script `npm run lint`, qui appelle `eslint .`.

- [ ] **Step 1: Vérifier Node**

```bash
node --version
npm view next@16 engines.node | tail -1
```

Si la version locale est inférieure à l'exigence, s'arrêter et le signaler. Ajouter dans `package.json` un champ `engines.node` reprenant l'exigence de Next 16, pour que Vercel s'y aligne.

- [ ] **Step 2: Monter Next et React**

```bash
npm install next@16 react@19 react-dom@19
npm install -D eslint-config-next@16 @types/react@19 @types/react-dom@19 @types/node@latest
```

Appliquer le guide de migration officiel de Next 16. Le code utilise déjà `params` asynchrone ; il n'y a ni middleware ni route d'API.

- [ ] **Step 3: Monter TypeScript au plafond accepté**

```bash
npm view eslint-config-next@16 peerDependencies.typescript
npm install -D "typescript@<6.1"
```

Si le plafond affiché a changé, utiliser celui affiché.

- [ ] **Step 4: Remplacer `next lint`**

Dans `package.json`, `"lint": "eslint ."`. Réécrire `eslint.config.mjs` en configuration à plat native : les configurations `core-web-vitals` et `typescript` exportées par `eslint-config-next` 16, puis `storybook.configs["flat/recommended"]`, sans `FlatCompat`. Ignorer `.next/`, `storybook-static/` et `next-env.d.ts`. Désinstaller `@eslint/eslintrc`. Monter ESLint en 10 seulement si `npm view eslint-config-next@16 peerDependencies.eslint` l'autorise.

- [ ] **Step 5: Vérifier le lint**

Run: `npm run lint`
Attendu : la commande s'exécute. Corriger les erreurs que la montée de version révèle dans `src/` ; ne désactiver aucune règle.

- [ ] **Step 6: Vérifier le build et le rendu**

Reprendre les commandes de la tâche 2, étape 5. Attendu : mêmes résultats, mise en page inchangée dans le navigateur.

- [ ] **Step 7: Vérifier les failles**

Run: `npm audit --omit=dev`
Attendu : plus aucune ligne `critical` concernant `next`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore(deps): upgrade to next 16 and react 19.3"
```

---

### Task 4 : bibliothèques du site

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `src/app/page.tsx`, `src/app/interviews/[slug]/page.tsx` (seulement si `next-mdx-remote` 6 l'exige)
- Modify: `src/app/layout.tsx` (seulement si `@vercel/analytics` 2 change son import)

- [ ] **Step 1: Monter**

```bash
npm install next-mdx-remote@latest lucide-react@latest @vercel/analytics@latest lenis@latest swiper@latest gray-matter@latest
npm install -D sharp@latest tailwindcss@latest @tailwindcss/postcss@latest
```

- [ ] **Step 2: Vérifier les types**

Run: `npx tsc --noEmit`
Attendu : aucune erreur. `ChevronLeft` et `ChevronRight` doivent toujours être exportés par `lucide-react` ; sinon, utiliser leur nouveau nom.

- [ ] **Step 3: Vérifier que le contenu MDX est intact**

Lire les notes de version de `next-mdx-remote` 6. Si les expressions JavaScript sont bloquées par défaut, les réautoriser par l'option prévue sur `MDXRemote` dans les deux pages : le contenu vient de fichiers du dépôt, il est de confiance.

```bash
npm run build && npm run start &
sleep 5
for slug in $(ls src/data | sed 's/\.mdx$//'); do
  printf "%s %s %s\n" "$slug" \
    "$(curl -s -o /dev/null -w '%{http_code}' localhost:3000/interviews/$slug)" \
    "$(curl -s localhost:3000/interviews/$slug | grep -o '/lovers/[^"]*' | sort -u | wc -l)"
done
kill %1
```

Attendu : 13 lignes, chacune avec le code 200 et un nombre de photos supérieur à 0. Comparer ce nombre, pour `valzuji`, à celui obtenu sur `master` : il doit être identique.

- [ ] **Step 4: Vérifier à l'œil**

Dans un navigateur : l'accueil, `/interviews/valzuji` (carrousel et vidéo) et `/interviews/visualapproachphotography` (vidéos). Le carrousel défile, les vidéos se lisent, le défilement fluide de l'accueil fonctionne.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore(deps): upgrade site libraries"
```

---

### Task 5 : Storybook 11, Vitest 5, Playwright

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `.storybook/main.ts`, `.storybook/preview.ts`, `.storybook/vitest.setup.ts`
- Modify: `vitest.config.ts`, `vitest.shims.d.ts`

- [ ] **Step 1: Monter Storybook**

```bash
npx storybook@latest upgrade
```

Accepter les migrations automatiques proposées. Tous les paquets `@storybook/*`, `storybook`, `eslint-plugin-storybook` et `@chromatic-com/storybook` doivent finir sur la même version majeure. Retirer `@storybook/addon-onboarding` de `package.json` et de `.storybook/main.ts` : il ne sert qu'à l'installation initiale.

- [ ] **Step 2: Monter Vitest et Playwright**

```bash
npm install -D vitest@latest @vitest/browser@latest @vitest/coverage-v8@latest playwright@latest
npx playwright install chromium
```

Adapter `vitest.config.ts` au guide de migration de Vitest : la déclaration du fournisseur de navigateur a changé depuis la version 3. Le projet garde un seul projet de test, `storybook`, sur Chromium sans interface.

- [ ] **Step 3: Vérifier Storybook**

Run: `npm run build-storybook`
Attendu : build réussi, sans story en erreur.

- [ ] **Step 4: Vérifier les tests**

Run: `npx vitest run`
Attendu : toutes les stories passent. Le nombre de tests ne doit pas être inférieur à celui relevé à la tâche 1, étape 2.

- [ ] **Step 5: Vérifier le lint**

Run: `npm run lint`
Attendu : aucune erreur, règles Storybook comprises.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore(deps): upgrade storybook, vitest and playwright"
```

---

### Task 6 : vérification d'ensemble et pull request

**Files:**
- Modify: `package.json`, `package-lock.json` (seulement si l'étape 1 trouve un retardataire)

- [ ] **Step 1: Chercher les retardataires**

```bash
npm outdated
npm audit --omit=dev
```

Attendu pour `npm outdated` : seuls TypeScript, et ESLint le cas échéant, restent sous leur dernière version, pour la raison donnée dans les contraintes. Attendu pour `npm audit` : aucune faille `critical` ni `high`. Lancer `npm audit fix` (sans `--force`) pour les dépendances transitives, puis relancer.

- [ ] **Step 2: Rejouer toutes les commandes depuis une installation propre**

```bash
rm -rf node_modules .next storybook-static
npm ci
npm run build
npm run lint
npm run build-storybook
npx vitest run
```

Attendu : les quatre commandes passent.

- [ ] **Step 3: Vérifier la navigation**

`npm run start`, puis dans Chrome : cliquer sur Suivant, Précédent et le logo. La transition animée se joue, la page change, le compteur de la barre se met à jour, et la console n'affiche aucune erreur. Rejouer la boucle de la tâche 4, étape 3 : 13 lignes en 200.

- [ ] **Step 4: Commit et pousser**

```bash
git add -A
git commit -m "chore(deps): fix remaining audit findings"
git push -u origin chore/lot-1-mise-a-jour-technique
```

Sauter le commit s'il n'y a rien à valider. Ne pousser qu'avec l'accord de Vincent.

- [ ] **Step 5: Ouvrir la pull request**

Depuis l'URL affichée par `git push`. Titre : `chore(deps): upgrade to next 16, react 19.3, storybook 11 and vitest 5`. Corps : versions avant et après, résultat de `npm audit --omit=dev`, résultat des quatre commandes, écarts éventuels par rapport à ce plan. Vérifier que l'aperçu Vercel se déploie et que l'accueil et une interview s'y affichent.
