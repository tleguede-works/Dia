# Reprise du travail — DIA (état au 06/12/2026)

Ce fichier permet de reprendre le chantier dans une autre session (Claude Code ou OpenCode, sur ta machine). Donne-le en premier à l'agent : « Lis `docs/reprise.md`, puis `AGENTS.md`, et continue. »

## 1. Où on en est

- Dépôt : `tleguede-works/Dia`, branche de travail **`claude/prompt-rule-smith-setup-nkdbzp`** (tout est poussé ; dernier commit de code : `8ca946a`, T-34).
- Mission : construire le MVP de DIA par les étapes E1 à E6 de `docs/plan.md`, puis écrire `docs/revue-e6.md` et s'arrêter. Le périmètre est le MVP seulement (`AGENTS.md`, `docs/referentiel.md`).
- Fait :
  - E1 à E3 : squelette Next.js 16, règles Rule Smith, CI, vérification (T-08 à T-18).
  - E4 (base) : T-20 à T-24, T-26. Enums, 27 tables, RLS, `public_api`, jobs `pg_cron`, seed de démonstration, 137 tests pgTAP (sur une base Postgres locale simulée, sans Docker).
  - E5 (design et composants) : T-30 thème, T-31 marque d'agence, T-32 composants (lots 1 à 6), T-33 formats, T-34 page de test `/composants` avec 16 tests Playwright.
- Chiffres : 170 tests Vitest, lint, `tsc`, Prettier, `jscpd` (< 3 %) et `npm run build` passent.
- Rien n'est branché à des données : les écrans de E6 n'existent pas encore.

## 2. Ce qui reste, dans l'ordre

1. **Débloquer T-25 / T-27 / T-28** (types générés, couche d'accès aux données, CI de la base). Voir « Décisions du propriétaire » plus bas : la décision 1 bloque tout le reste.
2. **T-19** : compléter `AGENTS.md` (sections du référentiel à relire selon le type de tâche).
3. **T-27** : couche d'accès `src/modules/<module>/data/{index,mock,supabase}.ts`, `mock.ts` typé par les types générés et tiré du seed, `src/server/public/*` typé sur `public_api`.
4. **T-35 à la fin de E6** : pages système, **T-36 (mesure de performance : P-01 et P-03 en MUI, Lighthouse mobile)**, puis site public (T-37…) et back-office, soit 59 écrans (`docs/inventaire-ecrans.md`).
5. **Composants encore à écrire quand un écran les demande** : `MessagePreview`, `PropertyForm` (le formulaire réel de l'assistant B-10 à B-14 avec `react-hook-form` et un schéma zod du module `catalog`).
6. À la fin de E6 : écrire `docs/revue-e6.md` et s'arrêter.

Une tâche T-xx = un commit `T-xx: …` ; une ligne dans `docs/journal.md` par lot ; décisions et contradictions dans `docs/decisions-agent.md`. Ne jamais modifier `docs/referentiel.md`, `prd.md`, `architecture.md` ni `plan.md`.

## 3. Démarrage sur ta machine

```bash
git clone https://github.com/tleguede-works/Dia.git && cd Dia
git checkout claude/prompt-rule-smith-setup-nkdbzp
npm ci
rulesmith status --json        # lire le champ `next` et le suivre
```

- **Rule Smith** doit être installé (`rulesmith` dans le PATH, dépôt `tleguede-works/rulesmith`). Les hooks Git lancent `rulesmith check --staged` à chaque commit. Sans lui, on ne commite pas : ne jamais utiliser `--no-verify`.
- **Docker** (absent du cloud) est disponible sur ta machine : lance alors `supabase start`, `supabase db reset` et `supabase test db`, les gates « Base » que je n'ai pas pu exécuter (déclarés `absent` dans les commits).
- **Playwright** : `npx playwright install chromium` puis `npx playwright test --trace off`. Dans le conteneur cloud il fallait `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium` ; chez toi, ne définis pas cette variable.
- `next dev` ajoute des blocs à `AGENTS.md` (règles Next.js). Ne les commite pas (`git checkout AGENTS.md`) ou désactive-les avec `agentRules: false` dans `next.config.ts` si tu le décides.
- Hôtes locaux : `app.localhost:3000` (back-office, page `/composants`), `<agence>.localhost:3000` (sites publics).

### Procédure de commit avec Rule Smith

1. `git add …` puis `git commit`. Le hook s'arrête avec le code 4 si la revue manque.
2. `rulesmith review context --staged`, lis chaque fichier modifié, puis `rulesmith review submit --staged < review.json` avec `{"reviewer":"…","findings":[],"areas_read":[{"file":"…","lines":"1-N"}…],"unreadable_without":[]}`.
3. Chaque fichier modifié doit figurer dans `areas_read`, avec des plages de lignes qui ne dépassent pas sa longueur. Un fichier **supprimé** ou **binaire** ne peut pas être lu : la revue le refuse (« blocked »). Ne déclare pas ces fichiers `unreadable_without`.
4. `git commit` à nouveau. Le trailer `Rulesmith-Reviewed` est ajouté tout seul.
5. Pousser : `git push -u origin claude/prompt-rule-smith-setup-nkdbzp`.

## 4. Travail mis de côté : T-25 et T-28

Le `git stash` du cloud n'existe pas sur ta machine. Je l'ai exporté en patch : **`docs/reprise-T25-T28.patch`** (CI avec job `database` et job `deploy-demo`, scripts `types:generate` et `types:check`, `scripts/types.mjs`). Il s'applique sur la branche actuelle (`git apply --check` passé) :

```bash
git apply docs/reprise-T25-T28.patch
npm run types:generate          # base locale démarrée (Docker), génère src/lib/supabase/types.ts
```

Le fichier `src/lib/supabase/types.ts` (≈ 1 700 lignes) n'est pas dans le patch : il se régénère. Dans HEAD c'est un fichier provisoire (`export type Database = Record<string, never>`). Sans Docker, la CLI sait aussi générer depuis le projet distant (`supabase gen types typescript --project-id <id>`).

**Blocage** : le gate `file-size` (300 lignes dans `src/**`) refuse ce fichier. Il faut une décision (section 5, point 1) avant de committer.

## 5. Décisions du propriétaire à prendre (j'attendais ton retour)

1. **Types générés vs gate `file-size`** (bloquant). Recommandation : modifier `.rulesmith/rules/architecture.md` pour exempter `src/lib/supabase/types.ts` (fichier généré, comme déjà pour `jscpd` et la couverture). Un changement de règle exige ton approbation (`workflow.md §Rules Maintenance`).
2. **`src/app/globals.css`** : supprimer ce fichier provisoire de E1, plus importé. La revue Rule Smith ne sait pas valider une suppression, donc il faut soit l'exempter dans `.rulesmith/config.yaml` (`review_exempt`, à toi), soit le supprimer toi-même.
3. **Déploiement de démo** (job `deploy-demo` du patch) : variables et secrets de dépôt `SUPABASE_DEMO_PROJECT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` ; secrets Vault `app_url` et `jobs_secret` dans la base distante. L'historique de migrations du projet distant `dia-demo` (créé via le MCP Supabase) diffère de celui du dépôt (noms et horodatages) : réconcilier avant tout `supabase db push`.
4. **`next dev` et `AGENTS.md`** : désactiver ou accepter les blocs auto-générés (`agentRules: false`).
5. **Corrections de documents que je n'ai pas le droit de faire** : l'exemple « vendredi 5 décembre 2026 » (H.10, `i18n.md`, `testing.md`) est faux, c'est un samedi ; les tests utilisent les vraies dates.
6. **Règles de mot de passe** : le référentiel n'en fixe aucune. Reprise de celles du design (8 caractères, une majuscule, un chiffre) dans `src/lib/password-rules.ts`.
7. **Marque d'agence** : la couleur saisie est la marque du thème clair (refusée sous 4,5:1, jamais assombrie) ; le sombre reçoit une variante éclaircie dérivée. La couleur secondaire d'agence est ignorée.
8. **Photos de démonstration** : de vraies photos libres de droits dans `public/demo/` (`<type>-<n>-{list,detail,og}`) ; sans elles les biens affichent le motif de marque.
9. **Demo Foncier** n'a pas de gestionnaire propre (le gestionnaire est partagé avec Demo Habitat), alors que le plan en demande « 3 membres dont un des 2 agences ».
10. **Relecture** de `docs/verification-e3.md` (lignes 1 à 11, 10 réponses) et des listes L-1, L-2, L-3 (quartiers, types, caractéristiques à valider).
11. **L-5 / T-36** : dès que la mesure Lighthouse existe, choisir entre pages publiques en MUI ou en HTML + variables CSS (voir le point suivant).

## 6. Pièges techniques déjà rencontrés

- **MUI `styled` et Server Components** : `styled` ne s'appelle pas depuis un Server Component (erreur de build). Tous les composants DIA qui l'utilisent ont `"use client"`. Ils sont rendus côté serveur mais leur JavaScript est envoyé : à mesurer en T-36. Une fonction appelée par un composant serveur doit vivre dans un fichier sans directive (ex. `field-ids.ts`). Les props fonctions (`render`, `onClick`…) ne passent pas d'un Server Component à un composant client.
- **Dark mode** : `cssVariables.colorSchemeSelector` doit valoir `"data-mui-color-scheme"` (la valeur `"data"` produit `data-dark`). Un vieux `next-server` sur le port 3000 trompe les contrôles : le tuer avant.
- **Gates de lint à connaître** : pas de `any`, pas de `#hex`, `rgba(`, `fontSize: 12`, `boxShadow: "…"` ni `toLocale*`/`Intl` dans `src/{app,components,modules}` ; `file-size` à 300 lignes dans `src/**` ; pas de `console.log` ; pas d'icône hors `design/icons/`.
- **Formats** : « 85 000 000 FCFA » utilise U+202F entre milliers et U+00A0 avant FCFA ; `formatDateLong` calcule le vrai jour de la semaine.
- **Vitest** n'a pas d'environnement DOM (`jsdom` est hors liste d'architecture §12) : les composants se testent par `renderToStaticMarkup`, les comportements (focus, Échap) par Playwright sur `/composants`.
- **Base locale sans Docker** (cloud uniquement) : Postgres 16 simulé avec `stub.sql` ; sur ta machine, utilise `supabase start`.
- **Supabase distant** : projet `dia-demo`, migrations appliquées par le MCP, conseillers de sécurité propres au moment de la vérification.

## 7. Cartes des fichiers utiles

| Besoin | Où |
|---|---|
| Règles du projet | `AGENTS.md`, `.rulesmith/rules/*.md` (`rulesmith where <zone>`) |
| Tâches et ordre | `docs/plan.md` (E0 à E8), `docs/inventaire-ecrans.md` |
| Vérité sur noms, schéma, permissions, critères | `docs/referentiel.md` |
| Journal et décisions | `docs/journal.md`, `docs/decisions-agent.md` |
| Thème et tokens | `src/theme/`, `design/tokens.json` |
| Composants | `src/components/dia/` (README de chaque composant dans `design/components/<Nom>/`) |
| Formats | `src/lib/format/`, `src/lib/whatsapp.ts`, `src/lib/password-rules.ts`, `src/lib/photo-limits.ts` |
| Textes | `src/i18n/fr.ts` |
| Base | `supabase/migrations/`, `supabase/seed.sql`, `supabase/tests/` |
| Page de test et parcours | `src/app/(app)/composants/`, `e2e/composants.spec.ts`, `playwright.config.ts` |
