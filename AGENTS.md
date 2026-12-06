# AGENTS.md — DIA

DIA est une plateforme pour agences immobilières au Togo. Chaque agence a son propre site d'annonces (sous-domaine ou domaine) et un back-office sur un domaine applicatif unique. Une seule application Next.js 16 et un seul projet Supabase servent toutes les agences ; elles sont isolées par RLS.

## Périmètre actuel : le MVP

Le MVP comprend :
- le site public de l'agence (recherche, fiche, galerie, contact, pages légales) ;
- la demande d'information et la demande de visite **sans compte** (nom + WhatsApp, mode « visite gratuite sur demande ») ;
- le back-office : biens, demandes, visites simples (date + agent), contacts, catalogue et quartiers, équipe, réglages ;
- e-mail et notifications dans l'application.

Ne fais pas encore :
- le compte visiteur, les SMS, le paiement FedaPay, les créneaux, l'espace agent (PWA) et la carte (v1) ;
- l'espace propriétaire, la console et les rôles personnalisés (v2) ;
- la recommandation par score et le dépôt de biens par les propriétaires (v3).

La version de chaque exigence, écran, table et valeur d'enum est dans `docs/referentiel.md`. Ne construis rien qui n'est pas au MVP. Exception : les enums sont créés avec toutes leurs valeurs dès la première migration (T-20).

## Documents, par ordre d'autorité

1. `docs/referentiel.md` : source unique des noms, versions, schéma, états, permissions, règles et critères.
2. `docs/architecture.md` : choix techniques, ADR, structure du dépôt (§11), bibliothèques et versions (§12).
3. `docs/plan.md` : étapes E0 à E8 et tâches T-xx.
4. `docs/prd.md` (besoin) et `docs/inventaire-ecrans.md` (écrans, points d'entrée, états).
5. `design/` : tokens, composants, icônes et polices du design system DIA.

Ne modifie pas les documents 1 à 4. Si tu trouves une contradiction, note-la dans `docs/decisions-agent.md` avec le choix fait et sa raison.

## Commandes

```bash
npm run dev                  # application (app.localhost:3000 et <agence>.localhost:3000)
supabase start               # base locale
supabase db reset            # migrations + seed, depuis zéro
supabase test db             # tests pgTAP (RLS, droits)
npm run lint && npx tsc --noEmit
npm test                     # vitest
npx playwright test          # parcours de bout en bout
supabase gen types typescript --local > src/lib/supabase/types.ts
```

Si un script du `package.json` porte un autre nom, mets ce tableau à jour.

## Conventions

- **Langue.** Noms techniques en anglais : tables, colonnes, enums, permissions, code. Interface et textes en français, centralisés dans `src/i18n/fr.ts`. La correspondance est dans le glossaire (section D du référentiel).
- **Modules.** Au MVP : `platform`, `catalog`, `crm`, `notifications` dans `src/modules/`. Un module n'importe que l'`index.ts` d'un autre ; c'est vérifié par `eslint-plugin-boundaries`.
- **Accès aux données.** Les écrans passent toujours par les fonctions `data/` de leur module. `mock.ts` ou `supabase.ts` est choisi par `DIA_DATA_SOURCE`. Aucun écran n'importe un client Supabase.
- **Clé secrète.** Seul `src/server/admin/` importe le client à clé secrète. Le site public ne lit que le schéma `public_api`.
- **Sécurité.**
    - Isolation par les fonctions SQL `private.is_member` et `private.has_perm`, jamais par un `agency_id` placé dans le jeton.
    - L'adresse exacte vit dans `property_private_location` et n'est jamais envoyée au site public.
- **Style.** Thème MUI construit depuis `design/tokens.json` (`cssVariables: true`). Aucune couleur, taille, ombre ou police en dur. Composants DIA dans `src/components/dia/`. Icônes DIA en SVG (`design/icons/`), aucun pack tiers.
- **Formats.**
    - Fuseau `Africa/Lome`.
    - Montants en FCFA sans décimales (« 150 000 FCFA »).
    - Numéros en E.164, +228 par défaut.
    - Dates et heures en français (« 05/12/2026 », « 14 h 30 »).
- **Mobile.** Le site public est conçu d'abord pour 360 px : aucun défilement horizontal, cibles tactiles de 44 px minimum. Le back-office est conçu pour 1280 px et reste utilisable jusqu'à 360 px, avec une navigation basse.

## Interdits

- Paquets : Prisma, `sharp`, Tailwind ou toute autre bibliothèque de style, un pack d'icônes, Axios, NextAuth, RTK Query (au MVP). Pas de paquet hors de la liste du §12 de l'architecture sans le noter dans `docs/decisions-agent.md`.
- Modifier la base à la main : toute modification passe par une migration dans `supabase/migrations/`.
- Contourner la revue Rule Smith ou les hooks Git (`--no-verify`).
- Écrire un secret dans le dépôt : utiliser `.env.local`, à partir de `.env.example`.
- Lorem ipsum, ou des états de démonstration affichés dans le contenu réel d'un écran.

## Définition de terminé pour une tâche

1. Le lint passe, frontières des modules comprises, ainsi que `tsc --noEmit` et les tests concernés.
2. La revue Rule Smith est passée et le commit cite l'ID de la tâche (ex. `T-41: …`).
3. Un écran est vérifié à 360 px et à 1280 px, et chacun de ses états de l'inventaire est atteignable avec les données fictives.
4. Les critères d'acceptation de ses exigences (section K du référentiel) sont couverts par un test dès que la fonctionnalité est branchée (E7).
5. Une ligne est ajoutée dans `docs/journal.md`.

## Index des règles

| Fichier | Sujet |
|---|---|
| `architecture.md` | architecture |
| `accessibility.md` | accessibility |
| `code-review.md` | code review |
| `coding-standards.md` | coding standards |
| `data-and-state.md` | data and state |
| `dependency-security.md` | dependency security |
| `design-system.md` | design system |
| `errors-and-loading-states.md` | errors and loading states |
| `external-system-contracts.md` | external system contracts |
| `forms.md` | forms |
| `git-workflow.md` | git workflow |
| `i18n.md` | internationalisation |
| `performance.md` | performance |
| `quality-gates.md` | quality gates |
| `security.md` | security |
| `testing.md` | testing |
| `ui-components.md` | ui components |
| `workflow.md` | workflow |

<!-- rulesmith:start -->
## Project rules

This project carries a rule set. Follow these steps:

1. Run `rulesmith status --json` and read the `next` field. Follow it; never infer the next step from the conversation.
2. Read the rule file that governs the area you are about to change: `rulesmith where <area>`.
3. Commit only through `git commit`; the Git hooks run `rulesmith check --staged`. Never pass `--no-verify`.
4. When the gate stops a commit (exit 4), run the rules-reviewer on the staged diff: `rulesmith review context --staged`, then `rulesmith review submit --staged`.
<!-- rulesmith:end -->
