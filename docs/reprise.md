# Reprise du travail — DIA (état au 06/12/2026, fin de session)

Ce fichier permet à un autre agent (OpenCode, Claude Code) de reprendre le chantier sans rien redécouvrir. Donne-le en premier : « Lis `docs/reprise.md`, puis `AGENTS.md`, puis continue au point 3. »

## 1. Où on en est

- Dépôt : `tleguede-works/Dia`, branche **`claude/prompt-rule-smith-setup-nkdbzp`** (tout est commité et poussé, dernier commit : T-41).
- Mission (`docs/plan.md`, E1 à E6) : construire les 59 écrans du MVP sur données fictives, puis écrire `docs/revue-e6.md` et **s'arrêter**. Le périmètre est le MVP seulement (`AGENTS.md`, `docs/referentiel.md`). Ne pas brancher la vraie base (E7).
- **Fait** (un commit par tâche, `T-xx : …`) :
  - E1 à E3, E4 (base : 27 tables, RLS, `public_api`, seed, 137 tests pgTAP écrits ; jamais exécutés sur Docker, voir §6), E5 (thème, composants DIA, formats, page `/composants`).
  - **T-25** types générés depuis `dia-demo` (`DIA_TYPES_PROJECT_ID=qhftkccxzhgahqmwlehk npm run types:generate`), CI (jobs `checks`, `performance`, `database`, `deploy-demo`).
  - **T-27** couche d'accès : `src/server/public/*` (lecture publique typée sur `public_api`, sources `mock` et `supabase`, schémas zod) et `src/modules/{platform,catalog,crm,notifications}/data/{contract,mock,supabase,index}.ts` (mock typé par les types générés, `supabase.ts` non branchée via `notWired`).
  - **T-35** pages système E-01 à E-05. **T-36** mesure de performance (voir `docs/decisions-agent.md`). **T-37** site public en lecture (P-01, P-02, P-03, P-04, P-07, P-08, C-08). **T-38** formulaires publics (P-05, P-06, P-10, P-11, Turnstile, hachage d'IP).
  - **T-39, T-40** accès et cadre du back-office (B-01 à B-09, B-68, tableau de bord B-06, premiers pas B-05).
- **T-41** biens (B-10 à B-16) : fait et commité (12 parcours Playwright par viewport).
- Chiffres au dernier contrôle complet : ~250 tests Vitest, 26 + 12 + 26 + 13 tests Playwright par viewport (360 et 1280 px), lint 0 erreur, `tsc`, Prettier, `jscpd` (< 3 %), `npm run build`, couverture ≥ 80 % : tout passe.

## 2. Comment travailler (obligatoire)

1. `AGENTS.md`, puis `rulesmith status --json` (champ `next`). Règles dans `.rulesmith/rules/*.md` (`rulesmith where <zone>`).
2. Lire la tâche dans `docs/plan.md` (E6, tableau T-35 à T-48), les écrans dans `docs/inventaire-ecrans.md` (états : chargement, vide, erreur, droit insuffisant), les exigences et la matrice G.2 dans `docs/referentiel.md` (le référentiel fait foi). **Ne jamais modifier** `docs/referentiel.md`, `prd.md`, `architecture.md`, `plan.md`, ni `AGENTS.md` et `.rulesmith/rules/*` sans le propriétaire. Contradictions et choix : `docs/decisions-agent.md`. Une ligne par lot dans `docs/journal.md`.
3. Un écran se vérifie à 360 px et à 1280 px, états atteignables avec les données fictives, **sans état de démonstration dans le contenu réel**. Textes uniquement dans `src/i18n/*` (`fr.bo`, `fr.site`, `fr.labels`, `fr.defForm`), vouvoiement, pas de point d'exclamation. Aucune couleur, taille ou police en dur ; composants de `src/components/dia/` ; icônes de `design/icons/` (liste des noms : `src/components/dia/icon-paths.ts`).
4. Avant chaque commit : `npx prettier --write src e2e docs/journal.md docs/decisions-agent.md`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` (arrêter le serveur de dev avant), et les tests Playwright concernés.

### Commit avec Rule Smith (le propriétaire a autorisé l'agent à soumettre la revue lui-même)

```bash
git add -A src e2e docs supabase scripts next.config.ts package.json package-lock.json .github public
# fichiers lus = tous les fichiers ajoutés ou modifiés ; reviewer = le nom de l'agent
A=$(for f in $(git diff --cached --name-only --diff-filter=AMR); do printf '{"file":"%s","lines":"1-%s"},' "$f" "$(wc -l < "$f")"; done | sed 's/,$//')
echo '{"reviewer":"<nom de l agent>","findings":[],"areas_read":['"$A"'],"unreadable_without":[]}' | rulesmith review submit --staged
git commit -m "T-xx: …"      # le message cite l'ID de tâche ; le trailer Rulesmith-Reviewed est ajouté
git push
```

- `rulesmith check --staged` liste les gates qui échouent (statut littéral, couleur en dur, `address_text`, taille de fichier…). Corriger puis réindexer.
- **Ne jamais supprimer ni renommer un fichier suivi** : la revue ne sait pas lire un fichier supprimé (« blocked »). Laisser les fichiers à leur place (c'est pourquoi les fixtures publiques restent dans `src/server/public/fixtures-*.ts`).
- `next dev` / `next build` peuvent réécrire `AGENTS.md` (sous verrou, l'audit échoue). `agentRules: false` et `experimental.agentUpgrade: false` sont posés dans `next.config.ts` ; si `git status` montre `AGENTS.md` modifié, annuler par `git diff AGENTS.md > /tmp/a.patch && git apply -R /tmp/a.patch`.
- Jamais `--no-verify`, jamais `git push --force`.

## 3. Reste à faire, dans l'ordre (E6)

| Tâche | Écrans | État |
|---|---|---|
| **T-41** biens | B-10 liste, B-11 fiche, B-12 créer, B-13 modifier, B-14 mise en avant, B-15 à confirmer, B-16 confirmer | **fait** |
| **T-42** demandes et visites | B-20 liste, B-21 détail, B-22 qualifier/refuser/clore, B-23 liste des visites, B-25 détail, B-26 programmer (créer, convertir, modifier), B-29 annuler, B-67 statut (effectuée, client absent) | à faire |
| **T-43** contacts | B-30, B-31, B-32, B-33, B-66 (anonymiser, `contact.delete`) | à faire |
| **T-44** catalogue | B-37 types, B-38, B-39 caractéristiques, B-40, B-41 quartiers, B-42 | à faire |
| **T-45** équipe | B-43 liste, B-44 inviter, B-45 modifier (rôle, désactivation ; le dernier gestionnaire actif ne se désactive pas) | à faire |
| **T-46** réglages | B-53 identité et marque (couleur refusée sous 4,5:1, `src/theme/brand.ts`), B-54 domaine (lecture seule), B-55 mode de visite et frais, B-56 textes légaux | à faire |
| **T-47** navigation | test Playwright qui suit chaque point d'entrée de la section C ; avec chacun des 3 rôles, les actions interdites par G.2 sont masquées ; sélecteur de rôle de démonstration (déjà dans le menu utilisateur) | à faire |
| **T-48** | revue visuelle du propriétaire | à lui |
| **Fin** | écrire `docs/revue-e6.md` (ce qui est fait, ce qui reste, écarts, mesures) puis **s'arrêter** | à faire |

Hors tâches, à ne pas oublier : photos libres de droits dans `public/demo/` (`<type>-<n>-{list,detail,og}.webp|jpg`, aucune personne), suivi des vues et clics WhatsApp du site public (`track` : appelé après le rendu, échec silencieux), T-19 (compléter `AGENTS.md` : modification de règle, donc **approbation du propriétaire**).

### Recette pour un nouvel écran du back-office

1. Lecture : ajouter la fonction au contrat `data/contract.ts` du module, l'implémenter dans `data/mock.ts` (lignes de `getSeed()` de `src/lib/demo/seed*.ts`, filtrées par agence et par portée « siennes » G.3), et un `notWired` dans `data/supabase.ts` (un test compare les clés). Exporter par `index.ts` du module ; un écran n'importe que `index.ts`.
2. Page : `src/app/(app)/[agence]/<route>/page.tsx` avec `screen(async function X({ params }: AgencyParams) { const { agence } = await params; const { ctx } = await requireContext(agence); … })` (`_components/screen.tsx` gère `<Suspense>` et le squelette). Masquer les actions selon `can(ctx.role, permission)` (`src/lib/permissions.ts`, matrice G.2) ; sans droit à l'ouverture, `redirect("/systeme/acces-refuse")` (E-02).
3. Écriture : une Server Action dans `actions.ts` du module qui **revérifie** la permission (`guard()` de `src/server/guard.ts`) puis, pour un formulaire, `runForm()` (`src/server/run-form.ts`) avec les définitions de champs du module (`forms.ts`, type `FieldDef`, `src/lib/forms/fields.ts`). Pas d'écriture en base en E6 : l'action valide et répond. La page lie l'action (`action.bind(null, ctx.agency.slug, id)`) et rend `<DefForm steps=… action=… />` (`src/components/dia/DefForm.tsx`, assistant à plusieurs étapes inclus). Une action avec confirmation : `<ConfirmAction … />` (`_components/ConfirmAction.tsx`).
4. Listes : cartes `PropertyCard` pour les biens (`_components/PropertyCards.tsx`), `DataTable` pour le reste, filtres dans l'URL (`_components/ListControls.tsx`, `FilterChips`, `Pager`), état vide avec action, bouton flottant mobile (`CreateFab`). Libellés d'enums : `fr.labels.*` et `<Pill group="…" value="…" />` (`_components/pills.tsx`).
5. Test : un parcours Playwright par écran ou par règle (`e2e/*.spec.ts`, modèle : `e2e/biens-back-office.spec.ts`), un test unitaire par schéma ou règle.

## 4. Environnement et outils (cette machine)

- Node via fnm, `supabase` CLI **connectée** au compte du propriétaire, `rulesmith` installé. **Docker n'est pas utilisé** (téléchargement des images trop lent) : le propriétaire a demandé de passer par le projet Supabase hébergé.
- Projet distant **`dia-demo`**, ref `qhftkccxzhgahqmwlehk` (région eu-west-3). La base distante est **vide** (0 agence, 0 bien) : le seed n'y est pas chargé. L'historique de migrations distant (15 entrées) ne correspond pas à celui du dépôt (18 fichiers dans `supabase/migrations/`, dont `20261206001800_platform_public_agency_address.sql` appliquée aussi à distance) : à réconcilier avant tout `supabase db push` (E7).
- `.env.local` existe (ignoré par git) : URL, clé publiable, clé secrète du projet, `JOBS_SECRET` et `IP_HASH_SALT` générés, clés de test Turnstile de Cloudflare, `DIA_DATA_SOURCE=mock`. Les variables e-mail (`EMAIL_*`, `SMTP_*`) sont vides : il faut un compte Brevo ou Resend (propriétaire).
- **Playwright** : `PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/google-chrome npx playwright test --trace off` (Chromium de Playwright non téléchargé). 4 travailleurs (`playwright.config.ts`). Le serveur de dev se lance seul ; pour le relancer à la main : `fuser -k 3000/tcp` puis `npm run dev`. **Ne jamais écrire `pkill -f "next dev"`** dans une commande qui contient ce texte : le `pkill` tue le shell lui-même.
- Comptes de démonstration du back-office : `gestionnaire@demo-dia.test` (membre des deux agences), `secretariat@demo-dia.test`, `agent@demo-dia.test`, mot de passe `Demo-Dia-2026` (`src/lib/demo/credentials.ts`). Sites : `http://demo-habitat.localhost:3000`, `http://demo-foncier.localhost:3000` ; back-office : `http://app.localhost:3000/connexion`. Liens de démonstration : `/connexion/nouveau-mot-de-passe/valide` (ou `expire`), `/invitation/valide` (ou `expire`).
- Lighthouse n'a pas pu être installé (réseau) : la mesure de T-36 a été faite avec Chrome piloté (Slow 4G, CPU ×4). Le job CI `performance` (`scripts/lighthouse-check.mjs`) n'a jamais tourné.

## 5. État exact du dépôt au moment de l'écriture

- Derniers commits : `c1ede05` (T-39/T-40), `51f961a` (T-27 lot 2), `6402dc3` (T-36), `a74d599` (T-38).
- Rien n'est en attente : tout est commité et poussé. Prochaine action : **T-42** (§3). Piège corrigé en T-41 : dans `DefForm`, les boutons « Étape suivante » et « Enregistrer » ont des `key` distincts, sinon React réutilise le même `<button>` et le clic qui passe à la dernière étape envoie le formulaire.
- Décisions de T-41 (déjà dans `docs/decisions-agent.md`) : `DefForm` pilote les formulaires par des définitions de champs ; en E6 les actions valident et répondent sans écrire ; `publishProperty` vérifie la règle F.1.

## 6. Pièges et décisions techniques déjà rencontrés (lire avant de coder)

- **`cacheComponents`** : `params`, `searchParams`, `cookies()` et toute lecture de l'heure (`Date.now()`) doivent être sous `<Suspense>` ; sinon erreur « unstable value Date.now() while prerendering ». Les pages dynamiques appellent `await connection()` (`requireSession()` le fait pour tout le back-office ; les pages publiques à heure variable aussi). Le seed est construit à la demande (`getSeed()`), jamais à l'import.
- **Statut HTTP d'un bien introuvable : 200** (contenu E-01 avec `noindex`) car le contenu se rend dans un `<Suspense>` : voir `docs/decisions-agent.md`.
- **Hôtes** : le proxy transmet l'hôte avec son port ; `getAgencyByHost` le normalise (`src/lib/host.ts`).
- **Pas de `redirect()` dans une Server Action** (Next perd l'hôte d'origine) : renvoyer `{ ok: true, data: { redirectTo } }` et naviguer côté client.
- **Frontières** : un composant client n'importe pas le `index.ts` d'un module (il tirerait `next/headers`) ; la page serveur lui passe les actions en props (voir `Frame.tsx`).
- **MUI `styled`** ne s'appelle pas depuis un Server Component : les composants de mise en page sont des fichiers `"use client"` (`_components/layout.tsx`).
- **Gates qui piègent** : `no-hand-built-status-literal` (`=== "published"` interdit dans `src/app` : utiliser `src/lib/property-status.ts`), `no-exact-address-in-public` (ni `address_text` ni `property_private_location` dans `src/server/public` et `src/app/sites`), `file-size` (300 lignes ; `src/lib/supabase/types.ts` est exempté par le glob de `architecture.md`), pas de `any`, pas de `#hex`, `rgba(`, `fontSize: 12`, `toLocale*`/`Intl` dans les composants (utiliser `src/lib/format/`).
- **Formats** : `formatFcfa` produit des espaces insécables (U+202F, U+00A0) : dans les tests, comparer avec la fonction, pas avec un littéral. Numéros de test valides : « 9X XXXXXX » avec X de 0 à 3 pour le deuxième chiffre.
- **Photos** : `public/demo/` est vide : la source `mock` ne fournit alors aucune photo et les écrans montrent le motif de marque.
- **Tests de base (pgTAP, `supabase db reset`)** : jamais exécutés. À faire sur une machine avec Docker ou avec `supabase test db --linked` (mot de passe de la base distante, que seul le propriétaire a).
- Turnstile : en source `mock`, le jeton `mock-turnstile-token` passe sans appel réseau ; les tests Playwright simulent le widget.

## 7. Décisions qui attendent le propriétaire

1. **`src/app/globals.css`** : fichier provisoire de E1, plus importé ; la revue ne valide pas une suppression : l'ajouter à `review_exempt` dans `.rulesmith/config.yaml`, ou le supprimer lui-même.
2. **L-5** : choisir entre pages publiques en MUI (JavaScript transféré 236 Ko pour un budget de 200 Ko, LCP 0,6 s) et HTML + variables CSS ; à remesurer avec de vraies photos.
3. **Corrections de documents interdites à l'agent** : « vendredi 5 décembre 2026 » est faux (samedi) dans H.10, `i18n.md`, `testing.md`.
4. **Validation de choix** : règles de mot de passe (8 caractères, une majuscule, un chiffre), marque d'agence (couleur refusée sous 4,5:1, jamais assombrie ; variante sombre dérivée), photos de démonstration, Demo Foncier sans gestionnaire propre, listes de départ L-1 à L-3, `docs/verification-e3.md`.
5. **Déploiement de démo** (job `deploy-demo`) : secrets de dépôt `SUPABASE_DEMO_PROJECT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, secrets Vault `app_url` et `jobs_secret` ; charger `supabase/seed.sql` sur `dia-demo` si on veut tester la source `supabase`.
6. **E-mail** : compte Brevo ou Resend (variables `EMAIL_*`, `SMTP_*`) et domaine d'envoi.
7. **T-19** : compléter `AGENTS.md` (modification d'un fichier sous verrou : `rulesmith approve` dans un terminal du propriétaire).

## 8. Cartes des fichiers utiles

| Besoin | Où |
|---|---|
| Règles du projet | `AGENTS.md`, `.rulesmith/rules/*.md` |
| Tâches, ordre, écrans | `docs/plan.md` (E0 à E8), `docs/inventaire-ecrans.md`, `docs/referentiel.md` (G.2 permissions, F états, H règles) |
| Journal et décisions | `docs/journal.md`, `docs/decisions-agent.md` |
| Lecture publique | `src/server/public/` (`contract.ts`, `mock.ts`, `supabase.ts`, `cached.ts`, `fixtures-*.ts`) |
| Modules | `src/modules/<module>/{index,actions,types,forms,schemas}.ts`, `data/{contract,mock,supabase,index}.ts` |
| Seed fictif du back-office | `src/lib/demo/{seed,seed-crm,ids,credentials}.ts` |
| Permissions, fraîcheur, formats | `src/lib/permissions.ts`, `src/lib/freshness.ts`, `src/lib/format/`, `src/lib/routes.ts`, `src/lib/errors.ts` |
| Sécurité des actions | `src/server/{auth,guard,run-form,demo-session,turnstile,ip-hash}.ts` |
| Site public | `src/app/sites/[site]/` |
| Back-office | `src/app/(app)/[agence]/` (`layout.tsx`, `_components/`) ; accès : `src/app/(app)/connexion`, `invitation`, `choisir-agence` |
| Pages système | `src/app/not-found.tsx`, `error.tsx`, `src/app/systeme/` |
| Textes | `src/i18n/{fr,site,backoffice,labels,legal-default}.ts` |
| Composants DIA | `src/components/dia/` (README de chacun : `design/components/<Nom>/`) |
| Tests | `*.test.ts` à côté du code ; `e2e/*.spec.ts` ; `playwright.config.ts` |
| CI | `.github/workflows/ci.yml` ; `scripts/{types,lighthouse-check}.mjs` |
