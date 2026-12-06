# Quality gates

## Status
> **Projet neuf : seuils stricts.** Le dépôt est en mode greenfield : aucun code existant n'est exempté, tous les gates s'appliquent dès la première ligne écrite. Le gate « Couverture » est `absent` tant qu'aucun fichier de logique n'existe (avant T-27) : sa commande échoue à 0 % sur des fichiers vides, et il ne doit pas être déclaré satisfait. Les gates « Base » et « Parcours » sont `absents` jusqu'à E4 et E6 ; Docker n'est pas disponible dans l'environnement cloud, donc « Base » se lance sur la machine du propriétaire.

## The Gate Table

| Gate | Commande | Seuil | Un échec signifie |
|---|---|---|---|
| Lint | `npm run lint` | 0 erreur, frontières de modules comprises | une règle de ce jeu est cassée dans le code |
| Types | `npx tsc --noEmit` | 0 erreur | un type a été élargi ou supprimé pour faire disparaître une erreur |
| Tests | `npm test` | 0 échec, 0 test ignoré | une régression, ou un test supprimé pour la cacher |
| Couverture | `npm run test:coverage` | ≥ 80 % (instructions, branches, fonctions, lignes) | du code de logique est arrivé sans test |
| Duplication | `npm run duplication` | ≤ 3 % | une seconde copie existe alors qu'un module partagé existe ou doit être créé |
| Vulnérabilités | `npm audit --omit=dev --audit-level=high` | 0 | une faille connue est atteignable dans l'arbre de dépendances |
| Build | `npm run build` | code de sortie 0 | une frontière serveur/client ou un `Suspense` manquant que ni le lint ni les types ne voient |
| Base (dès E4) | `supabase db reset` puis `supabase test db` | 0 échec pgTAP | une migration, une politique RLS ou un seed est cassé |
| Parcours (dès E6) | `npx playwright test` | 0 échec | un parcours de la section K du référentiel ne passe plus |

L'ordre suit le coût d'un oubli : les gates rapides d'abord. `npm run build` passe avant le commit d'un écran, car `cacheComponents` rejette un accès à `params` ou `cookies()` hors `<Suspense>` à la compilation seulement.

## What "Couverture ≥ 80 %" means here, exactly

| Question | Réponse pour ce projet |
|---|---|
| Quelles couches sont comptées ? | `src/modules/*/data/`, `src/modules/*/actions.ts`, `src/lib/`, `src/server/`, `src/i18n/`, `src/theme/` (voir `include` dans `vitest.config.ts`). Les écrans (`src/app/`) et les composants visuels (`src/components/`) sont hors seuil : ils sont couverts par Playwright. |
| Quelle métrique ? | Instructions, branches, fonctions et lignes, chacune à 80 % ; la plus basse décide. |
| Quel rapport ? | Un seul rapport V8 fusionné ; jamais une moyenne de moyennes par module. |
| Qu'est-ce qui est exclu ? | `types.ts` généré et les fichiers de test. Toute nouvelle exclusion s'écrit dans `vitest.config.ts` avec la raison dans le message de commit. |

- La couverture mesure ce qui s'est exécuté, pas ce qui a été vérifié : un test sans assertion pour monter le chiffre est interdit.

## What "Duplication ≤ 3 %" means here, exactly

| Question | Réponse pour ce projet |
|---|---|
| Quel détecteur ? | `jscpd`, via `npm run duplication` ; aucun autre détecteur n'est mélangé. |
| Quels réglages ? | 50 jetons minimum, 5 lignes minimum (réglages par défaut, écrits dans le script). |
| Qu'est-ce qui est exclu ? | Fichiers de test, `types.ts` généré, `.next/`, `node_modules/`. |
| Comment est calculé le ratio ? | Lignes dupliquées divisées par lignes analysées, sur `src/`. |

## What "0 vulnérabilité" means here

| Question | Réponse pour ce projet |
|---|---|
| Quel scanner ? | `npm audit` sur `package-lock.json`, dépendances de production seulement (`--omit=dev`). |
| Correctif en version majeure ? | Un commit dédié, jamais mélangé à une fonctionnalité. |
| Correctif impossible aujourd'hui ? | Consigné dans `docs/decisions-agent.md` avec le paquet, la raison et une date d'expiration ; jamais toléré en silence. |

## When a Gate Fails
- Corrigeable dans ce changement : corrige, ne commite pas par-dessus.
- Demande un refactor hors périmètre : sépare le changement, ou fais le refactor d'abord.
- Demande une décision : arrête-toi et demande ; n'invente pas de seuil et n'affaiblis pas le gate.
- Outil absent : note `absent` dans le message de commit ; ne coche pas le gate.
- Jamais : relever un seuil pour passer, ajouter `--no-verify`, supprimer un test qui échoue, exclure un fichier du scanner pour effacer son résultat. Relever un seuil est une décision écrite dans `docs/decisions-agent.md` avec date et raison.

## When Blocked
- Un gate ne peut pas tourner parce que son outil manque : déclare-le `absent`, jamais `passed`.
- Un échec qui ressemble à un problème d'environnement (Docker absent, port occupé, version de Node) : lis la documentation de l'outil pour cette combinaison avant de modifier le gate.
- Jamais : déclarer un gate satisfait sans avoir lancé sa commande.

## Definition of Done
1. `npm run lint`, `npx tsc --noEmit` et `npm test` sortent avec le code 0.
2. `npm run build` sort avec le code 0 avant le commit d'un écran ou d'une route.
3. `npm run test:coverage` et `npm run duplication` sortent avec le code 0 dès que le gate Couverture n'est plus `absent`.
4. `npm audit --omit=dev --audit-level=high` ne signale rien lors d'un ajout ou d'une mise à jour de paquet.
