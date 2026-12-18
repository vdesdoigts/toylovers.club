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
