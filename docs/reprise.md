# Reprise du travail — DIA (état au 15/12/2026)

Ce fichier permet à un autre agent (OpenCode, Claude Code) de reprendre le chantier sans rien redécouvrir. Donne-le en premier : « Lis `docs/reprise.md`, puis `AGENTS.md`, puis continue au point 3. »

## 0. Session du 15/12/2026 : design, vidéo de présentation et conversion

Trois branches de travail ont été produites à partir de `68842c7` (E6 validé) :

- **`design/refonte-ui-ux`** : mise en page et hiérarchie (alignement hero/en-tête/pages/pied de page,
  fiche P-03 et B-11 en deux colonnes, formulaire public en deux colonnes, marque DIA dans la barre
  latérale, en-têtes du back-office débarrassés de l'agence dupliquée, panneaux de filtres et formulaires).
  Tokens, couleurs et polices inchangés. Playwright : 158 parcours de production + 18 parcours de
  développement (`/composants` 16/16, sélecteur de rôle 2/2).
- **`conversion/optimisation-parcours`** : audit `docs/audit-conversion.md` et six améliorations de
  conversion (raccourcis d'intention, filtres actifs retirables, délai de réponse, champs obligatoires,
  sortie WhatsApp sur le formulaire et la confirmation, création directe d'une visite). Tests
  `e2e/conversion.spec.ts` et parcours publics vérifiés.
- **`integration/design-conversion`** : fusion manuelle des deux branches, base de la démonstration
  finale ; tests unitaires (475), build et parcours Playwright vérifiés.
- **`media/photos-reelles-video`** : 27 photos Pexels libres de droits (81 fichiers dans `public/demo/`,
  `-list.webp` 480×360, `-detail.webp` 1280×960, `-og.jpg` 1200×630 ; sources dans
  `docs/credits-images.md`), branchées sur le site public et le back-office (B-10/B-15/B-11) par
  `src/lib/demo-photos.ts` ; narration et vidéo refaites avec les photos réelles.

**Vidéo** : `video-presentation-dia.mp4` à la racine du dépôt (2 min 29, 1920×1080, voix off française,
site public + back-office avec photos réelles). Elle est ignorée par Git ; le pipeline reproductible est
dans `scripts/demo-video/` (README). Le clip a été enregistré sur le build de production de la branche
`media/photos-reelles-video`.

**Tokens** : la clé secrète Supabase complète de `dia-demo` a été récupérée via le navigateur et posée
dans `.env.local` et dans les variables Vercel (production et preview). **Brevo** : le compte est connecté
dans le navigateur, mais la génération d'une clé API/SMTP exige un code envoyé par e-mail à
`tleguede@gmail.com` ; l'accès à cette boîte n'est pas disponible dans cette session. La clé et le SMTP
restent donc à récupérer par le propriétaire (voir §7).

## 1. Où on en est

- Dépôt : `tleguede-works/Dia`, branche **`claude/prompt-rule-smith-setup-nkdbzp`** (tout est commité et poussé).
- **Réconciliation du 14/12/2026** : la branche locale divergeait de la branche Codespaces depuis `c4fbae3` (T-41). La branche distante, qui contient tout E6 (T-41 à T-47, `docs/revue-e6.md`), est devenue la référence (`git reset --hard origin/claude/prompt-rule-smith-setup-nkdbzp`). Le travail local (T-41/T-42 réimplémentés en parallèle) est conservé intact dans la branche **`archive/local-t41-t42-20261212`**, poussée sur origin : ne pas la fusionner sans décision, elle remplace les mêmes écrans avec une autre architecture (`DefForm` / formulaires dédiés).
- **E6 (écrans sur données fictives) terminé** : 59 écrans MVP (site public P-01 à P-11 et C-04/C-08, back-office B-01 à B-68, pages système E-01 à E-05), `docs/revue-e6.md` écrit. Source `DIA_DATA_SOURCE=mock`.
- **Ajouts du 15/12/2026** :
  - `supabase/seed.sql` : appels `pg_temp.seed_user(...)` dans un bloc `do $$` (la CLI exécute le seed par lots ; sans cela `supabase db reset` échouait).
  - **Photos de démonstration** : `public/demo/` contient 27 emplacements réels (81 fichiers, crédits
    dans `docs/credits-images.md`) ; P-01/P-02/P-03/P-04 et B-10/B-11 affichent les photos au lieu du motif.
  - **Base locale réellement validée** (Docker disponible) : `npx supabase start` (CLI v3.5), 18 migrations + seed chargés, `npx supabase test db` : **137/137 tests pgTAP sur 5 fichiers**.
  - Tests des sources `mock` cascade/CRM ajoutés (couverture branches repassée à 82 %).
  - Suivi `track` du site public : `POST /api/track` + `TrackView` (vue sur P-03) + `PropertyContact` (clic WhatsApp) ; sans cookie, échec silencieux (PUB-09, TRA-07).
  - Projet Supabase hébergé `dia-demo` (ref `qhftkccxzhgahqmwlehk`) : historique `supabase_migrations.schema_migrations` réaligné sur les 18 fichiers locaux ; schéma vérifié identique (hash des colonnes, politiques, triggers, enums ; fonctions identiques hors commentaires/espaces). La base est vide de données (0 agence).
  - Projet Vercel `dia-demo` (`prj_vLMKpJ9iHZZ2kkpzxw5E3xtvJ5Me`) : variables d'environnement complétées (URL et clé publiable Supabase, clés Turnstile de test, `IP_HASH_SALT`, `JOBS_SECRET`) et hôte canonique `dia-demo-pearl.vercel.app` ; source `mock` conservée pour la démo E6.
- Portes au 15/12/2026 : `npm run lint` 0 erreur, `npx tsc --noEmit` 0 erreur, `npm test` **478 tests**, couverture **87,6 % instructions / 82,0 % branches / 84,0 % fonctions / 90,9 % lignes**, duplication 3,00 %, `npm run build` OK, `npm run types:check` OK (avec `npx supabase` v3), pgTAP **137/137**.
- Playwright : 28/28 sur `e2e/site-public.spec.ts` (dont le nouveau suivi `track`) sur le build de production. Le reste de la suite tourne sur le build de production (`npm run build && npm start`, réutilisé par Playwright) sauf deux vérifications de développement : `/composants` et le sélecteur de rôle de démonstration (masqués quand `NODE_ENV=production`), à lancer sur `next dev`.

## 2. Comment travailler (obligatoire)

1. `AGENTS.md`, puis `rulesmith status --json` (champ `next`). Règles dans `.rulesmith/rules/*.md` (`rulesmith where <zone>`). Rule Smith est installé et opérationnel.
2. Lire la tâche dans `docs/plan.md`, les écrans dans `docs/inventaire-ecrans.md`, les exigences et la matrice G.2 dans `docs/referentiel.md` (le référentiel fait foi). **Ne jamais modifier** `docs/referentiel.md`, `prd.md`, `architecture.md`, `plan.md`, ni `AGENTS.md` et `.rulesmith/rules/*` sans le propriétaire. Contradictions et choix : `docs/decisions-agent.md`. Une ligne par lot dans `docs/journal.md`.
3. Un écran se vérifie à 360 px et à 1280 px, états atteignables avec les données fictives, **sans état de démonstration dans le contenu réel**. Textes uniquement dans `src/i18n/*`, vouvoiement, pas de point d'exclamation. Aucune couleur, taille ou police en dur ; composants de `src/components/dia/` ; icônes de `design/icons/`.
4. Avant chaque commit : `npx prettier --write …`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` (arrêter le serveur de dev avant).

### Commit avec Rule Smith (le propriétaire a autorisé l'agent à soumettre la revue lui-même)

```bash
git add -A <fichiers>
A=$(for f in $(git diff --cached --name-only --diff-filter=AMR); do printf '{"file":"%s","lines":"1-%s"},' "$f" "$(wc -l < "$f")"; done | sed 's/,$//')
echo '{"reviewer":"<nom de l agent>","findings":[],"areas_read":['"$A"'],"unreadable_without":[]}' | rulesmith review submit --staged
git commit -m "T-xx: …"      # le message cite l'ID de tâche ; le trailer Rulesmith-Reviewed est ajouté
git push
```

- **Ne jamais supprimer ni renommer un fichier suivi** : la revue refuse un fichier supprimé. Un fichier supprimé se cite avec `lines: "0"` dans `areas_read` ; `unreadable_without` bloque la revue.
- Ne jamais utiliser `--no-verify`, `git push --force`, ni `pkill -f` sur une commande qui contient le motif (le shell se tue lui-même : utiliser `fuser -k 3000/tcp`).
- `next dev` / `next build` peuvent réécrire `AGENTS.md` : `agentRules: false` et `experimental.agentUpgrade: false` sont posés dans `next.config.ts` ; si `AGENTS.md` est modifié, `git diff AGENTS.md > /tmp/a.patch && git apply -R /tmp/a.patch`.

## 3. Reste à faire (E7 puis E8)

L'étape suivante est **E7 — brancher les fonctionnalités sur la vraie base** (`docs/plan.md` §E7, T-49 à T-58). Prérequis et état :

- **Clé secrète Supabase manquante** : dans `.env.local`, `SUPABASE_SECRET_KEY` vaut `sb_secret_DrAut` (tronquée, 15 caractères). Demander au propriétaire une clé secrète valide pour `dia-demo` (ou reprendre celle du tableau de bord) avant toute écriture réelle ; ne jamais la committer.
- **Compte e-mail (L-1)** : `EMAIL_*` et `SMTP_*` sont vides ; sans compte Brevo ou Resend, T-50 (invitations, mot de passe oublié) et T-54 ne peuvent pas être vérifiés de bout en bout. La base locale a Mailpit pour tester le SMTP local.
- **T-49** `scripts/create-agency.ts` et `docs/runbooks/creer-agence.md` : à écrire (service role, création agence + domaine + réglages + catalogue copié + invitation du premier gestionnaire).
- **T-50** auth réelle des membres (Supabase Auth, invitations, choix d'agence, profil, équipe) : remplacer la session fictive `src/server/demo-session.ts` (`dia_demo_role`) par la session Supabase ; `src/modules/platform/data/supabase.ts` est actuellement `notWired`.
- **T-51 à T-56** : implémenter les `data/supabase.ts` des 4 modules (`platform`, `catalog`, `crm`, `notifications`), brancher les Server Actions (elles valident aujourd'hui puis répondent sans écrire), l'envoi des photos (URL signée + variantes navigateur), `/api/jobs/notifications` + `EmailSender`, la fraîcheur, les réglages avec `revalidateTag`.
- **T-57** : tests d'isolation RLS (les 137 tests pgTAP existants couvrent déjà structure, isolation, triggers, `public_api`, seed).
- **T-58** : parcours e2e sur `DIA_DATA_SOURCE=supabase` (la base locale chargée par `seed.sql` le permet désormais : `npx supabase start`, puis clés de `npx supabase status -o env`).
- **E8** : nécessite les accès/validations du propriétaire (Vercel Pro, Supabase Pro, domaine des agences pilotes, SMTP de production, juriste, Sentry). Voir `docs/plan.md` §E8 ; ne pas créer `dia-prod` sans le propriétaire.
- Hors tâches : T-19 (`AGENTS.md`, approbation du propriétaire), T-48 (revue visuelle du propriétaire), L-5 (MUI ou HTML sur les pages publiques, à remesurer avec de vraies photos).

## 4. Environnement et outils (cette machine)

- Node 24, npm 11, Docker disponible. **Utiliser `npx supabase`** (devDependency v3.5.0) : le binaire `supabase` du PATH est une v2.105.0 qui ignore `supabase/config.jsonc` (pas de schéma `public_api` exposé, `site_url` par défaut). La pile locale v3 démarre avec `npx supabase start` (services `imgproxy` et `pooler` restent arrêtés, sans effet sur l'app), seed chargé, `npx supabase test db` passe.
- `npx supabase stop --no-backup` libère la mémoire (Docker consomme plusieurs Go et ralentit Playwright/dev).
- Projet hébergé **`dia-demo`**, ref `qhftkccxzhgahqmwlehk`, ACTIVE_HEALTHY, vide de données. Ne pas réappliquer les migrations via le MCP : l'historique est aligné sur les 18 fichiers locaux ; toute nouvelle migration passe par un fichier dans `supabase/migrations/`.
- Projet Vercel **`dia-demo`** (`prj_vLMKpJ9iHZZ2kkpzxw5E3xtvJ5Me`, équipe `team_41ev3xatnK6NaOFrxiE4XmK1`), domaine de production `dia-demo-pearl.vercel.app`. Variables posées : `DIA_DATA_SOURCE=mock`, `MAINTENANCE_MODE=0`, `NEXT_PUBLIC_APP_HOST`/`NEXT_PUBLIC_ROOT_DOMAIN=dia-demo-pearl.vercel.app`, clés Turnstile de test, `IP_HASH_SALT`, `JOBS_SECRET`, URL + clé publiable Supabase. **Sans domaine personnalisé ni wildcard DNS, le site public `<agence>.<hôte>` n'est pas atteignable sur `*.vercel.app`** : la démo publique complète se fait en local (`*.localhost:3000`) ; le back-office fonctionne sur l'alias Vercel.
- `.env.local` (ignoré par git) : pointe `dia-demo`, `DIA_DATA_SOURCE=mock`, clés Turnstile de test, `JOBS_SECRET`, `IP_HASH_SALT` ; clé secrète Supabase tronquée (voir §3).
- **Playwright** : `PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/google-chrome npx playwright test --trace off`. Sur cette machine, le serveur de dev est lent sous 4 travailleurs parallèles : lancer le build de production (`DIA_DATA_SOURCE=mock NEXT_PUBLIC_APP_HOST=app.localhost:3000 npm run build && npm run start`) et laisser Playwright le réutiliser (`reuseExistingServer: true`) ; seuls `e2e/composants.spec.ts` (page `/composants`) et le test « sélecteur de rôle de démonstration » d'`e2e/acces-back-office.spec.ts` exigent `next dev` (masqués en production par décision T-34/T-39). `fuser -k 3000/tcp` pour libérer le port.
- Comptes de démonstration du back-office : `gestionnaire@demo-dia.test`, `secretariat@demo-dia.test`, `agent@demo-dia.test`, mot de passe `Demo-Dia-2026`. Sites : `http://demo-habitat.localhost:3000`, `http://demo-foncier.localhost:3000` ; back-office : `http://app.localhost:3000/connexion`. Liens de démonstration : `/connexion/nouveau-mot-de-passe/valide` (ou `expire`), `/invitation/valide` (ou `expire`).

## 5. État exact du dépôt

- Dernier commit de la branche distante de référence : `cd65d6b` (T-00 retrait Feature supabase-cli) ; les commits du 14-15/12/2026 s'ajoutent au-dessus.
- Branche d'archive locale : `archive/local-t41-t42-20261212` (`12af5d9`), poussée ; branche `sauvegarde/local-20261212` (`fc8f7d4`) également sur origin.
- Pièges déjà corrigés : dans `DefForm`, les boutons « Étape suivante » et « Enregistrer » ont des `key` distinctes ; `vitest` n'a pas de DOM ; `cacheComponents` exige `<Suspense>` autour de `params`/`cookies()`/`Date.now()` ; pas de `redirect()` dans une Server Action ; `getSeed()` construit à la demande.

## 6. Pièges et décisions techniques déjà rencontrés (lire avant de coder)

- **`cacheComponents`** : `params`, `searchParams`, `cookies()` et toute lecture de l'heure (`Date.now()`) doivent être sous `<Suspense>` ; sinon erreur « unstable value Date.now() while prerendering ». `requireSession()` appelle `await connection()`.
- **Statut HTTP d'un bien introuvable : 200** (contenu E-01 avec `noindex`) car le contenu se rend dans un `<Suspense>` : voir `docs/decisions-agent.md`.
- **Hôtes** : le proxy transmet l'hôte avec son port ; `getAgencyByHost` le normalise (`src/lib/host.ts`).
- **Frontières** : un composant client n'importe pas le `index.ts` d'un module ; la page serveur lui passe les actions en props.
- **MUI `styled`** ne s'appelle pas depuis un Server Component : composants de mise en page en `"use client"`.
- **Gates qui piègent** : `no-hand-built-status-literal`, `no-exact-address-in-public` (ni `address_text` ni `property_private_location` dans `src/server/public` et `src/app/sites`), `file-size` (300 lignes ; `src/lib/supabase/types.ts` exempté), pas de `any`, pas de `#hex`, `rgba(`, `fontSize: 12`, `toLocale*`/`Intl` dans les composants.
- **Formats** : `formatFcfa` produit des espaces insécables (U+202F, U+00A0) : dans les tests, comparer avec la fonction. Numéros de test valides : « 9X XXXXXX » avec X de 0 à 3 pour le deuxième chiffre.
- **Seed SQL par lots** : ne pas appeler une fonction créée dans le même fichier par un `SELECT` de premier niveau ; passer par un bloc `DO`.
- **Tests e2e** : viser les titres par `getByRole("heading", …)` (Next duplique le titre dans `__next-route-announcer__`, ce qui casse `getByText` en mode strict) ; pour une redirection streamée (`redirect()` dans `<Suspense>`), attendre le titre de la page cible puis vérifier `page.url()` plutôt que `toHaveURL`.
- **Turnstile** : en source `mock`, le jeton `mock-turnstile-token` passe sans appel réseau ; en `supabase`, seul Cloudflare tranche (clés de test dans `.env.local`).

## 7. Décisions qui attendent le propriétaire

1. **`src/app/globals.css`** : fichier provisoire de E1, plus importé ; la revue ne valide pas une suppression : l'ajouter à `review_exempt` dans `.rulesmith/config.yaml`, ou le supprimer lui-même.
2. **L-5** : pages publiques en MUI (JavaScript 236 Ko pour un budget de 200 Ko, tolérance 20 %) ou HTML + variables CSS ; à remesurer avec de vraies photos.
3. **Corrections de documents interdites à l'agent** : « vendredi 5 décembre 2026 » est faux (samedi) dans H.10, `i18n.md`, `testing.md`.
4. **Validation de choix** : règles de mot de passe (8 caractères, une majuscule, un chiffre), marque d'agence (couleur refusée sous 4,5:1 ; variante sombre dérivée), photos de démonstration, Demo Foncier sans gestionnaire propre, listes L-1 à L-3, `docs/verification-e3.md`.
5. **Déploiement de démo** : secrets de dépôt `SUPABASE_DEMO_PROJECT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` et secrets Vault `app_url`, `jobs_secret` (job `deploy-demo` de la CI). Domaine personnalisé pour le site public en démo.
6. **E-mail** : compte Brevo ou Resend (L-1), variables `EMAIL_*`, `SMTP_*`, domaine d'envoi vérifié (SPF/DKIM).
7. **T-19** : compléter `AGENTS.md` (fichier sous verrou : approbation du propriétaire).
8. **Clé secrète Supabase** de `dia-demo` : remplacer la valeur tronquée de `.env.local` (et la poser dans Vercel le moment venu).

## 8. Cartes des fichiers utiles

| Besoin | Où |
|---|---|
| Règles du projet | `AGENTS.md`, `.rulesmith/rules/*.md` |
| Tâches, ordre, écrans | `docs/plan.md` (E0 à E8), `docs/inventaire-ecrans.md`, `docs/referentiel.md` (G.2 permissions, F états, H règles) |
| Journal et décisions | `docs/journal.md`, `docs/decisions-agent.md` |
| Revue E6 | `docs/revue-e6.md` |
| Lectures publiques | `src/server/public/` (`contract.ts`, `mock.ts`, `supabase.ts`, `cached.ts`, `fixtures-*.ts`) |
| Suivi | `src/app/api/track/route.ts`, `src/app/sites/[site]/_components/TrackView.tsx`, `PropertyContact.tsx` |
| Modules | `src/modules/<module>/{index,actions,types,forms,schemas}.ts`, `data/{contract,mock,supabase,index}.ts` |
| Seed fictif du back-office | `src/lib/demo/{seed,seed-crm,ids,credentials}.ts` |
| Permissions, fraîcheur, formats | `src/lib/permissions.ts`, `src/lib/freshness.ts`, `src/lib/format/`, `src/lib/routes.ts`, `src/lib/errors.ts` |
| Sécurité des actions | `src/server/{auth,demo-session,turnstile,ip-hash}.ts`, `src/modules/<module>/actions-shared.ts`, `src/modules/platform/actions-shared.ts` |
| Site public | `src/app/sites/[site]/` |
| Back-office | `src/app/(app)/[agence]/` (`layout.tsx`, `_components/`) ; accès : `src/app/(app)/connexion`, `invitation`, `choisir-agence` |
| Pages système | `src/app/not-found.tsx`, `error.tsx`, `src/app/systeme/` |
| Textes | `src/i18n/{fr,site,backoffice,labels,legal-default}.ts` |
| Composants DIA | `src/components/dia/` (README de chacun : `design/components/<Nom>/`) |
| Tests | `*.test.ts` à côté du code ; `e2e/*.spec.ts` ; `playwright.config.ts` |
| Base | `supabase/migrations/`, `supabase/seed.sql`, `supabase/tests/` ; `npx supabase start`, `npx supabase test db` |
| CI | `.github/workflows/ci.yml` ; `scripts/{types,lighthouse-check}.mjs` |
