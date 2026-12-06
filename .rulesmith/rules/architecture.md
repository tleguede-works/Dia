# Architecture

## Commands
- Frontières et lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Build : `npm run build`
- Tests : `npm test`

## Definition of Done
1. `npm run lint` sort avec le code 0, frontières de modules comprises.
2. `npx tsc --noEmit` sort avec le code 0.
3. `npm run build` sort avec le code 0.
4. Un module d'une version ultérieure n'a pas de dossier ; un module du MVP a `index.ts`, `actions.ts`, `data/{index,mock,supabase}.ts` et `components/`.

## When Blocked
- Une règle de frontière échoue après 2 tentatives : arrête-toi et montre l'import refusé et le message de `eslint-plugin-boundaries`.
- Un besoin contredit la structure : arrête-toi, dis-le avec la raison, et note la contradiction dans `docs/decisions-agent.md`. Une disposition qui demande une exception est une décision, pas une convention.
- Deux modules ont légitimement besoin du même concept : signale l'ambiguïté plutôt que de choisir en silence le module propriétaire.
- Jamais : désactiver une règle de frontière, importer l'intérieur d'un autre module, mettre du code partagé dans un module parce qu'il y a été écrit en premier.

## Folder Layout
```
src/proxy.ts                 réécriture par hôte, aucune lecture en base
src/app/(app)/               domaine applicatif : connexion, invitation, [agence]/…
src/app/sites/[site]/        sites publics : P-*, pages légales ; écrans fins, aucune logique
src/app/api/jobs/            routes appelées par pg_cron, protégées par JOBS_SECRET
src/modules/<module>/        platform, catalog, crm, notifications
src/server/public/           lecture publique typée sur public_api
src/server/admin/            seul endroit qui importe le client à clé secrète
src/lib/                     clients Supabase, formats, types générés, schémas partagés
src/components/dia/          composants DIA sur MUI
src/theme/, src/i18n/fr.ts   thème construit depuis design/tokens.json ; textes
```

## Dependency Direction
- `src/app` appelle les modules par leur `index.ts` et les composants de `src/components/dia/` ; rien n'importe `src/app`.
- Un module n'importe d'un autre module que son `index.ts`, car un import interne casse l'isolation que vérifie `eslint-plugin-boundaries`. [imposed: docs/architecture.md, section 5]
- Un module n'écrit que dans ses tables ; une écriture qui traverse deux modules passe par une fonction du module cible. [imposed: docs/architecture.md, section 5]
- `src/server/admin/` est le seul dossier qui lit `SUPABASE_SECRET_KEY` ; `src/server/public/` ne lit que le schéma `public_api`. [imposed: docs/architecture.md, section 8.2]
- Un écran lit ses données par les fonctions `data/` d'un module, jamais par un client Supabase (`data-and-state.md §The Mandatory Access Shape`). [imposed: docs/architecture.md, ADR-21]
- Aucun cycle entre modules ; `src/lib/` et `src/components/dia/` ne dépendent d'aucun module.
- Les modules `booking`, `payments` (v1), `owners`, `console` (v2) et `recommendation` (v3) n'existent pas au MVP.

## Host Resolution
- `src/proxy.ts` réécrit tout hôte différent de `NEXT_PUBLIC_APP_HOST` vers `app/sites/[site]/…` sans lire la base ; le layout résout l'agence par `getAgencyByHost(host)` en cache. [imposed: docs/architecture.md, ADR-02]
- Un domaine non principal redirige en 301 vers le domaine principal ; un hôte inconnu donne E-01.
- L'agence de la requête n'est jamais déduite d'un `agency_id` du jeton : un utilisateur peut appartenir à plusieurs agences et choisit l'agence dans B-68 (`/[agence]/…`).

## Centralized Concerns
Avant de créer un format, un schéma, une constante, un libellé ou une variante de composant, cherche l'existant avec `grep -rn "<nom>" src/`. Ajoute à l'endroit canonique, pas un littéral au point d'appel ni un second module.

| Sujet | Endroit canonique | Jamais |
|---|---|---|
| couleurs, tailles, ombres, rayons | `src/theme/` depuis `design/tokens.json` | une valeur dans un composant |
| textes d'interface | `src/i18n/fr.ts` | un texte français dans un composant |
| formats FCFA, dates, téléphones | `src/lib/` (une fonction par format) | `Intl` ou `toLocale*` dans un composant |
| routes de l'application | un module de routes dans `src/lib/` | une chaîne construite au point d'appel |
| clients Supabase | `src/lib/supabase/{browser,server}.ts` et `src/server/admin/` | un second client avec une autre configuration |
| variables d'environnement | lues une fois, validées au démarrage | `process.env.X` éparpillé |
| schémas zod | dans le module propriétaire | une forme littérale dans un écran |
| type d'erreur normalisé | `src/lib/` | une erreur brute dans un composant |

## File Size and Responsibility
- La responsabilité compte plus que le nombre de lignes : un fichier de 250 lignes à une seule responsabilité est correct, cinq petits fichiers aux préoccupations mêlées ne le sont pas. Question de décision : si je change X, Y doit-il changer aussi ? Sinon, sépare.
- Au-delà de 300 lignes, un fichier de `src/` se découpe (gate `file-size`, avertissement à 200 lignes). Exception : `src/lib/supabase/types.ts`, généré par la CLI Supabase, n'est pas découpé ; le glob des gates l'exclut (il n'a pas de syntaxe d'exclusion), donc tout nouveau sous-dossier de `src/lib/` s'ajoute à ce glob.
- Un écran reste fin : disposition, composition et en-tête ; la logique va dans un module.
- Sépare l'accès aux données et la présentation : jamais les deux dans le même fichier.
- N'extrais qu'à la troisième occurrence, ou à la deuxième quand les deux copies ne divergeront pas ; une extraction se place dans le module qui l'utilise, `src/lib/` seulement si plusieurs modules s'en servent.
- Ne découpe pas artificiellement pour passer le seuil, ne refactore pas du code qui marche sans raison mesurée.

## Conventions
- Alias `@/` pour tous les imports internes ; pas d'import relatif qui sort du dossier courant.
- Ordre des imports : paquets externes, composants, modules, `src/lib/`, types.
- Un composant est un Server Component par défaut ; `"use client"` seulement pour un événement, un hook ou une API du navigateur, au plus petit sous-arbre possible.
- Les barrels d'export sont réservés aux `index.ts` de modules ; aucun autre fichier de réexport.

## Canonical Example
- Réécriture par hôte : `src/proxy.ts`.
- Accès aux données d'un module : `src/modules/catalog/data/index.ts`.

## Gates
```yaml
gates:
  - id: no-supabase-client-in-screens
    rule: architecture.md §Dependency Direction
    on: "src/app/**/*.{ts,tsx}"
    forbid-import: "@/lib/supabase"
  - id: no-supabase-client-in-components
    rule: architecture.md §Dependency Direction
    on: "src/components/**/*.{ts,tsx}"
    forbid-import: "@/lib/supabase"
  - id: no-secret-key-outside-admin
    rule: architecture.md §Dependency Direction
    on: "src/{app,modules,components,lib}/**/*.{ts,tsx}"
    forbid: 'SUPABASE_SECRET_KEY'
  - id: file-size-warning
    rule: architecture.md §File Size and Responsibility
    on: "src/{app,components,i18n,modules,server,theme}/**/*.{ts,tsx},src/proxy.ts,src/lib/*.{ts,tsx},src/lib/format/**/*.{ts,tsx},src/lib/supabase/{browser,server}.ts"
    max-lines: 200
    severity: warn
  - id: file-size
    rule: architecture.md §File Size and Responsibility
    on: "src/{app,components,i18n,modules,server,theme}/**/*.{ts,tsx},src/proxy.ts,src/lib/*.{ts,tsx},src/lib/format/**/*.{ts,tsx},src/lib/supabase/{browser,server}.ts"
    max-lines: 300
```
