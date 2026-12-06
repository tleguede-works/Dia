# Testing

## Status
> Exécuteur : Vitest ^5 avec Testing Library, configuré dans `vitest.config.ts` (environnement `node`, alias `@`). Playwright (parcours) et pgTAP (base) arrivent avec E6 et E4 ; jusqu'alors leur ligne de la Definition of Done est `absent`.

## Commands
- Unitaires : `npm test`
- Couverture : `npm run test:coverage`
- Parcours (dès E6) : `npx playwright test --trace off`
- Base (dès E4, Docker requis) : `supabase test db`

## Definition of Done
1. `npm test` sort avec le code 0, sans test ignoré.
2. Une logique nouvelle ou modifiée a au moins un test du chemin principal et un test d'erreur ou de limite.
3. Chaque schéma zod est testé directement : une entrée valide passe, chaque cas invalide produit l'erreur du bon champ.
4. Chaque fonction de format de H.10 a ses tests : « 150 000 FCFA », « 05/12/2026 », « vendredi 5 décembre 2026 », « 14 h 30 », « +228 90 00 00 00 ».
5. Les seuils de `quality-gates.md §The Gate Table` sont tenus.

## When Blocked
- Un test échoue pour une raison qui ressemble à l'environnement (module introuvable, `cacheComponents`, absence de Docker) : lis la documentation de l'outil pour cette version avant de réécrire le test.
- Jamais : ignorer, commenter, supprimer ou mettre en quarantaine un test pour passer au vert.

## Status Gating
- Un test qui n'affirme rien est interdit : il passe pour toujours et ne signale rien.
- Un nouveau test doit pouvoir échouer : vérifie qu'il échoue contre le comportement cassé avant de le commiter.
- Un test instable se répare ou se supprime avec sa raison dans le message de commit ; il n'est jamais marqué `skip`.

## What to Test
| Cible | Ce que le test vérifie |
|---|---|
| Schémas zod (`src/lib/`, modules) | entrée valide ; chaque cas invalide donne l'erreur du bon champ ; messages en français |
| Formats (`src/lib/format`) | les exemples de H.10 ; l'arrondi FCFA sans décimales ; fuseau `Africa/Lome` |
| Téléphones | normalisation E.164 depuis « 90 00 00 00 », « +228 90 00 00 00 », « 0022890000000 » ; rejet d'un numéro invalide |
| Tri « Recommandés » (H.7) | mis en avant, puis non périmés, puis périmés, par date de publication |
| Fraîcheur (H.3) | J+30 périmé, J+45 masqué ; le statut ne change pas |
| Fonctions `data/` | `mock.ts` renvoie la forme des types générés ; `mock.ts` et `supabase.ts` ont la même signature |
| Composants DIA | chaque état de leur README ; cible tactile de 44 px à 360 px |
| Parcours (Playwright) | un test par critère de la section K ; 360 px sans défilement horizontal ; adresse de démo absente du HTML de P-03 |
| Base (pgTAP) | toute table de `public` a RLS et une politique ; un membre de A lit 0 ligne de B ; `anon` refusé sur `property` et `property_private_location` |

## Behaviour, Not Implementation
- Affirme ce que l'utilisateur voit et ce qui s'est passé, pas quelle fonction interne a été appelée.
- Affirme le contrat d'un message d'erreur (affiché, bon champ), pas sa phrase, sauf quand la phrase est l'exigence (« Trop de demandes, réessayez dans une heure. »).
- Teste avec les données de `mock.ts` : elles ont la forme exacte des vraies.

## Mock at the Boundary
- Moque ce qui n'appartient pas au projet : Supabase, Turnstile, le fournisseur d'e-mail, l'horloge. Ne moque ni React, ni MUI, ni la logique testée.
- Un mock garde la signature réelle : utilise `mock.ts` du module plutôt qu'un objet libre.
- Une seule approche de moquage dans le dépôt.

## Structure & Naming
- Un fichier de test se place à côté du code : `format.ts` et `format.test.ts`.
- Le nom d'un test est une phrase qui commence par un verbe : `formate 150000 en « 150 000 FCFA »`. `test 1` et `fonctionne` ne sont pas des noms.
- Un fichier Playwright par parcours, nommé d'après le parcours (`demande-de-visite.spec.ts`), pas d'après la page.

## E2E Scope
- Parcours critiques seulement : demande de visite P-10 vers B-20, conversion en visite B-26, connexion B-01, publication d'un bien B-10, changement d'agence B-68.
- Un comportement qui se vérifie en test unitaire ou de composant ne passe pas en Playwright.
- Le parcours tourne contre l'application réelle sur `app.localhost:3000` et `<agence>.localhost:3000`, avec `DIA_DATA_SOURCE` fixé.
- Les données de test portent un suffixe unique : un nom fixe entre en collision avec le tour précédent.
- Exécute Playwright avec `--trace off` ; réactive `--trace on` seulement pour déboguer un échec.

## Coverage
- Le seuil et son périmètre sont dans `quality-gates.md §What "Couverture ≥ 80 %" means here, exactly`.
- Un test sans assertion écrit pour monter le chiffre est interdit.
