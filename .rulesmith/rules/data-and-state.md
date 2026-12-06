# Data and state

## Commands
- Types générés : `supabase gen types typescript --local > src/lib/supabase/types.ts` (dès E4, Docker requis)
- Lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Tests : `npm test`

## Definition of Done
1. Un écran lit ses données uniquement par les fonctions de `src/modules/<module>/data/index.ts`.
2. `mock.ts` et `supabase.ts` exportent les mêmes fonctions avec la même signature, typée par `src/lib/supabase/types.ts` ; un test vérifie que `mock.ts` renvoie la forme des types.
3. Une modification de schéma est une migration dans `supabase/migrations/` ; les types générés sont commités avec elle.
4. `npm run lint`, `npx tsc --noEmit` et `npm test` sortent avec le code 0.

## When Blocked
- Une donnée dont l'écran a besoin n'existe pas dans le schéma du référentiel (section E) : arrête-toi et signale-le dans `docs/decisions-agent.md` ; n'ajoute pas de colonne à la main.
- Une fonction d'accès demande de lire deux modules : écris-la dans le module cible et expose-la par son `index.ts`.
- Jamais : modifier la base à la main, importer un client Supabase dans un écran, lire `property_private_location` hors d'une fonction réservée à `property.exact_address`.

## The Mandatory Access Shape
- Chaque module expose ses lectures et écritures par `index.ts`, puis le fichier `src/modules/catalog/data/index.ts` (même forme dans chaque module), puis `mock.ts` ou `supabase.ts`, selon `DIA_DATA_SOURCE` (`mock` ou `supabase`) lu une seule fois dans ce fichier.
- Un écran ne choisit jamais la source ; passer de `mock` à `supabase` (E7) ne modifie aucun fichier d'écran.
- Le site public lit par `src/server/public/*`, typé sur les fonctions de `public_api` ; il ne lit jamais une table de `public`.
- Une écriture qui traverse deux modules est une fonction du module cible (ex. `public_api.submit_inquiry` crée le contact et met la notification en file).
- Les données fictives de `mock.ts` sont tirées du seed et portent exactement les colonnes des types générés ; elles couvrent chaque statut MVP des sections F.1, F.2, F.3 et F.5, dont un bien périmé (J+30) et un bien masqué (J+45).

## Demo states
- Chargement, vide, erreur et hors ligne se déclenchent par un paramètre de démonstration ou par un jeu de données fictif, jamais par un composant ajouté au contenu réel.
- Le paramètre de démonstration est refusé en production (`?host=` suit la même règle, `docs/architecture.md`, section 7).

## Server State and Client State
- L'état serveur (biens, demandes, visites, contacts) n'est pas copié dans Redux : une fonction `data/` renvoie la donnée, la page serveur la rend.
- Le store Redux ne porte que l'état d'interface du back-office (tiroir ouvert, étape de l'assistant, filtre en cours) ; le store se crée dans un fournisseur client, pas dans un module global.
- Les filtres de recherche publics vivent dans l'URL (`/biens?…`) : la page est partageable et rendue côté serveur. Aucun filtre public dans Redux.
- Le brouillon d'un bien est gardé à chaque étape de l'assistant (BO-02) côté base, pas dans le navigateur.

## Caching
- `getAgencyByHost(host)` est déclarée avec `'use cache'`, `cacheTag('host:' + host)` et `cacheLife('hours')` (ADR-02).
- `revalidateTag` s'appelle dans chaque action qui change un bien publié, la marque, le domaine, les textes légaux ou le catalogue : le site public reflète le changement en 1 minute au plus.
- Une page qui lit `cookies()`, `headers()` ou `params` hors `<Suspense>` échoue au build (`cacheComponents` est activé).

## Formats in Data
- Montants : entiers FCFA, jamais de décimales ; dates : `timestamptz` UTC en base, affichées en `Africa/Lome` ; numéros : E.164 en base.
- Un nom technique est en anglais (tables, colonnes, enums, permissions) ; son libellé français vient du glossaire (section D) via `src/i18n/fr.ts`.

## Gates
```yaml
gates:
  - id: no-rtk-query
    rule: data-and-state.md §Server State and Client State
    on: "src/**/*.{ts,tsx}"
    forbid-import: "@reduxjs/toolkit/query"
  - id: no-supabase-in-screens
    rule: data-and-state.md §The Mandatory Access Shape
    on: "src/{app,components}/**/*.{ts,tsx}"
    forbid-import: "@supabase"
  - id: no-data-source-in-screens
    rule: data-and-state.md §The Mandatory Access Shape
    on: "src/{app,components}/**/*.{ts,tsx}"
    forbid: 'DIA_DATA_SOURCE'
```
