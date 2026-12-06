# Rule set report

Généré le 2026-12-06 à partir de `AGENTS.md`, `docs/architecture.md`, `docs/plan.md`, du référentiel (section B.7 TRA, H.10), de `design/README.md` et des gabarits de Rule Smith. Ce fichier est un enregistrement, pas une règle.

## Stack
- `package.json` → Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript ~5.9, MUI 9, Supabase, Vitest 5.
- Un module d'outillage (`app`) ; `src/modules/*` sont des modules métier, pas des paquets.
- Baseline : lint, types, tests et build verts sur le squelette ; couverture `absente` (aucun fichier de logique). Mode : greenfield.

## Seuils retenus
| Gate | Valeur | Origine |
|---|---|---|
| Couverture | ≥ 80 % (instructions, branches, fonctions, lignes) sur la logique | valeur par défaut du gabarit `quality-gates` ; périmètre à valider (Q1) |
| Duplication | ≤ 3 % (jscpd, 50 jetons, 5 lignes) | valeur par défaut du gabarit ; à valider (Q2) |
| Taille de fichier | avertissement 200, blocage 300 lignes | gabarit `architecture` ; à valider (Q3) |
| Performance P-03 | LCP < 3 s, JS initial ≤ 200 Ko compressés, score ≥ 80 | TRA-04, ADR-18 |
| Contraste | ≥ 4,5:1 (texte), 3:1 (contours et icônes) | `design/README.md`, ADR-06 |

## Domaines : source et contenu propre au projet
| Domaine | Contenu propre à DIA | Source |
|---|---|---|
| architecture | modules et frontières, résolution par hôte, concerns centralisés, taille de fichier | architecture.md §5, §7.3, ADR-02, ADR-13 |
| workflow | ordre E1 à E6, décisions de l'agent, journal par lot | PROMPT.md, plan.md |
| git-workflow | message avec ID de tâche, branche désignée, aucune PR sans demande | AGENTS.md, plan.md |
| quality-gates | table de 9 gates, définition de la couverture et de la duplication, gates absents | gabarit + vitest.config.ts |
| code-review | checklist propre à DIA (isolation, adresse exacte, design, périmètre MVP) | référentiel TRA, AGENTS.md |
| coding-standards | types stricts, nommage, constantes métier (J+30, J+45, 20 par page) | gabarit + H.3, H.10 |
| security | RLS, `public_api`, adresse exacte, Turnstile, consentement, journalisation | TRA-02, TRA-03, TRA-06, ADR-03, ADR-05 |
| data-and-state | forme d'accès `mock`/`supabase`, Redux limité à l'UI, cache par hôte | ADR-07, ADR-21, ADR-02 |
| errors-and-loading-states | type d'erreur normalisé, quatre états, pages E-01 à E-05, messages | gabarit + TRA-01, ACC-01, ACC-02 |
| forms | schéma zod partagé, Turnstile, consentement, assistant de bien | PUB-14, TRA-06, BO-02 |
| ui-components | liste fermée de 68, une action principale, cartes avec photo, confiance du site public | PROMPT.md §4, design/README.md |
| accessibility | contraste, cibles de 44 px, focus, `StatusPill` | TRA-05, design/README.md |
| i18n | `fr.ts`, voix, formats FCFA/dates/téléphones, textes légaux à valider | H.10, TRA-08, design/README.md |
| performance | budget P-03, rendu serveur, images et polices, mesure T-36 | TRA-04, ADR-18, ADR-11 |
| design-system | tokens, 6 gates contre les valeurs en dur, marque par agence | ADR-06, design/README.md |
| dependency-security | versions fixées, paquets interdits avec leur remplaçant | architecture.md §12 |
| external-system-contracts | Supabase, e-mail, Turnstile, WhatsApp, éléments hors MVP | architecture.md §8 |

## Domaines omis
Aucun : les 18 domaines s'appliquent.

## Questions ouvertes au propriétaire
Q1 à Q4 (`rulesmith questions`) : périmètre de la couverture, seuil de duplication, seuils de taille de fichier, gate de couverture `absent` jusqu'à T-27.

## Limites connues
- Docker est absent de l'environnement cloud : les gates « Base » (`supabase db reset`, `supabase test db`) n'ont pas pu être exécutés.
- `npx depcheck` est cité dans `dependency-security.md` ; l'outil n'est pas installé et se lance via `npx`.
- Les gates d'import ciblent `@/lib/supabase` et `@supabase` ; `eslint-plugin-boundaries` couvre le reste (`npm run lint`).
