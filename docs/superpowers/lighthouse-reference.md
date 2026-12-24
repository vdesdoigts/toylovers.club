# Référence Lighthouse avant mise à jour

Relevé du 2026-12-17 sur la production, Lighthouse mobile, une seule passe par page. Les valeurs varient de quelques points d'une passe à l'autre.

| Page | Performance | SEO | LCP | CLS | Poids total |
|---|---|---|---|---|---|
| `https://toylovers.club` | 87 | 100 | 3,5 s | 0 | 2 567 Kio |
| `https://toylovers.club/interviews/valzuji` | 96 | 92 | 2,3 s | 0 | 2 312 Kio |

Les deux adresses redirigent vers `https://www.toylovers.club`, alors que les canonical et le sitemap du site déclarent le domaine sans `www`. À traiter au lot 2.

## État des commandes sur `master` (Next 15.4.4)

| Commande | Résultat |
|---|---|
| `npm run build` | passe |
| `npm run lint` | passe, avec des avertissements |
| `npm run build-storybook` | passe |
| `npx vitest run` | 83 tests passent, 4 échouent (les quatre stories de `navigation-links`) |

## Après le lot 2 (SEO)

Relevé du 2026-12-18 en local (`next start`), Lighthouse mobile, catégorie SEO uniquement.

| Page | SEO | Vérifications en échec |
|---|---|---|
| `/` | 100 | aucune |
| `/interviews` | 100 | aucune |
| `/interviews/valzuji` | 100 | aucune |

Poids du HTML de `/interviews/valzuji` : 173 Ko avant, 61 Ko après (le contenu des autres interviews n'est plus envoyé à la barre de navigation).

## Après le lot 3 (performance)

Relevé du 2026-12-18 en local (`next start`), Lighthouse mobile, médiane de trois passes. Ces mesures n'ont ni CDN ni latence réelle : elles ne sont pas comparables au relevé de production ci-dessus et ne prouvent pas le seuil de LCP. À refaire sur l'aperçu Vercel.

| Page | Performance | SEO | LCP | CLS | Poids total |
|---|---|---|---|---|---|
| `/` | 94 | 100 | 3,15 s | 0 | 935 Kio |
| `/interviews` | 88 | 100 | 3,98 s | 0 | 1 384 Kio |
| `/interviews/brightstatusmedia` | 99 | 100 | 2,25 s | 0 | 1 496 Kio |

Le seuil de 2,5 s n'est pas atteint en local sur `/` ni sur `/interviews`. Dans les deux cas l'élément LCP est une photo d'environ 150 Ko servie en 1080 à 1440 px de large ; la rendre prioritaire n'a pas changé la mesure. Le gain restant passe par des variantes plus petites des photos, écartées pour ce lot.

Ce qu'un téléphone (390 × 844) télécharge au premier affichage, sans défilement, local contre production : La production est encore à l'état d'avant le lot 2 : la baisse du HTML vient du lot 2, celle des images et des polices du lot 3.

| Page | Images | Polices | HTML |
|---|---|---|---|
| `/` | 7 (689 Ko) contre 15 (2 077 Ko) | 1 contre 6 | 50 Ko contre 161 Ko |
| `/interviews/brightstatusmedia` | 12 (1 248 Ko) contre 19 (2 243 Ko) | 1 contre 6 | 58 Ko contre 171 Ko |
