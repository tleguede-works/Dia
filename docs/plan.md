# Plan d'implémentation — DIA (v0.2)

2026-12-05 · LEGUEDE Komlagan Thibaut Legrand

L'ordre du MVP : préparer, poser le squelette et les données, construire tous les écrans sur données fictives, brancher le réel, mettre le pilote en ligne. Une étape ne commence que quand la précédente a sa définition de terminé validée par Thibaut.

Les ID d'écrans, d'exigences, d'ADR et de points ouverts viennent du référentiel (`docs/referentiel.md`, rév. 2). Le besoin est dans le doc, les écrans dans l'doc, les choix techniques dans le doc.

## Vue d'ensemble

Le MVP compte 9 étapes, de E0 à E8, chacune fermée par sa porte. La sortie du MVP ouvre la v1, puis la v2 et la v3.

Les écrans arrivent en E6 seulement, sur des données fictives de la forme exacte des vraies (E4). Le réel se branche ensuite en E7.

## Étapes du MVP

Le MVP se construit en 9 étapes, de E0 à E8, chacune fermée par une porte : sa définition de terminé.

Règles communes à toutes les étapes :

- Chaque tâche porte un ID `T-xx` et cite ses écrans et ses exigences du référentiel.
- Une tâche est finie quand lint (dont frontières), types et tests concernés passent en CI, et que la revue Rule Smith est passée.
- Une étape est finie quand toutes les cases de sa définition de terminé sont cochées par Thibaut.
- L'agent de code montre son plan avant d'écrire, et s'arrête à la fin de l'étape demandée.

### E0 — Préparer

Objectif : le dossier existe, les choix qui bloquent la fondation sont faits et les documents sont figés dans le dépôt. Thibaut fait cette étape sans agent de code ; Lara (Claude) rédige les textes du MVP (T-68).

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-01 | Choisir et acheter le nom de domaine DIA. | — | L-2, `NEXT_PUBLIC_ROOT_DOMAIN` |
| T-02 | Choisir Brevo ou Resend, créer le compte, vérifier le domaine d'envoi (SPF, DKIM). | — | L-1, ADR-20 |
| T-03 | Créer le dossier, le dépôt Git et le dépôt GitHub privé. | — | J.4 |
| T-04 | Exporter en Markdown figé le PRD, l'inventaire, l'architecture, ce plan et le référentiel dans `docs/`. | — | J.4 |
| T-05 | Écrire `AGENTS.md` (objectif, périmètre MVP, commandes, paquets interdits, conventions, formats, ordre de lecture, définition de terminé) et `CLAUDE.md` (`@AGENTS.md`). | — | J.3, J.4, D, H.10 |
| T-06 | Écrire `.env.example` avec les variables MVP et « sortie du MVP », sans valeurs. | — | J.6 |
| T-07 | Créer les comptes Supabase (projet démo gratuit), Vercel et Cloudflare Turnstile. | — | ADR-12, PUB-14 |
| T-68 | Rédiger docs/textes-mvp.md (textes légaux par défaut, e-mails, messages WhatsApp préremplis, textes des états vides et d'erreur) : Lara (Claude) rédige, l'associé relit, Thibaut valide. Les textes légaux passent ensuite chez le juriste (T-64) avant la fin d'E8. | — | J.4, J.9, L-4, PUB-15, NOT-03 |

Terminé quand :

- [ ] L-1 et L-2 sont tranchés et écrits dans `AGENTS.md`.
- [ ] Le domaine d'envoi est vérifié chez le fournisseur d'e-mail (SPF et DKIM valides).
- [ ] `docs/` contient les 5 exports, chacun daté.
- [ ] `docs/textes-mvp.md` est rédigé par Lara, relu par l'associé et validé par Thibaut.
- [ ] `AGENTS.md`, `CLAUDE.md` et `.env.example` sont sur `main`.

### E1 — Squelette Next.js 16 et Supabase

Objectif : l'application et la base locale démarrent avec la structure du dépôt prévue, sans aucun écran métier.

Thibaut donne : `AGENTS.md`, `.env.example`, les §11 et §12 du dossier d'architecture.

```text
Lis AGENTS.md, puis docs/architecture.md §11 (structure du dépôt et routes) et §12 (bibliothèques).
Initialise le projet : Next.js 16 (App Router, TypeScript, npm) et Supabase CLI dans supabase/.
Installe seulement les paquets marqués MVP, aux plages du §12. Aucun paquet de la liste « Ne pas installer ».
Crée l'arborescence du §11 et src/proxy.ts. N'écris aucun écran métier ni aucune migration.
Montre-moi ton plan avant d'écrire.
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-08 | Initialiser Next.js 16 avec npm et TypeScript ~5.9 ; installer les paquets MVP aux plages fixées. | — | J.3 |
| T-09 | Créer l'arborescence : 4 modules (`platform`, `catalog`, `crm`, `notifications`) avec `data/{index,mock,supabase}.ts`, `src/server/{public,admin}`, `src/lib/supabase`, `src/theme`, `src/components/dia`, `src/i18n/fr.ts`. | — | J.2, J.4, ADR-13 |
| T-10 | `supabase init` ; `config.toml` versionné, SMTP personnalisé lu dans `SMTP_*`, URL de redirection locales. | — | ADR-19, ADR-20, J.5 |
| T-11 | `src/proxy.ts` : tout hôte différent de `NEXT_PUBLIC_APP_HOST` est réécrit vers `app/sites/[site]`, sans lecture en base. | — | ADR-02, ADR-14 |
| T-12 | Clients `browser.ts` et `server.ts` (`@supabase/ssr`, `getAll`/`setAll`) ; `server-only` sur `src/server/*`. | — | ADR-03, J.3 |
| T-13 | Règles `eslint-plugin-boundaries` : modules isolés ; seul `src/server/admin` lit `SUPABASE_SECRET_KEY`. | — | ADR-13, J.6 |

Terminé quand :

- [ ] `app.localhost:3000` et `<agence>.localhost:3000` affichent chacun leur page provisoire.
- [ ] `supabase start` démarre la base locale sans erreur.
- [ ] Lint et `tsc --noEmit` passent.
- [ ] Un import volontaire de `src/server/admin` depuis un module fait échouer le lint.
- [ ] `package.json` ne contient aucun paquet interdit.

### E2 — Rule Smith et intégration continue

Objectif : aucun code n'entre dans le dépôt sans règles écrites, revue avant commit et CI verte.

Thibaut donne : Rule Smith (son outil, sur son GitHub) et `AGENTS.md`.

```text
Active Rule Smith sur ce dépôt en suivant sa procédure.
Écris les règles de code du projet à partir d'AGENTS.md (conventions, interdits, frontières des modules).
Installe le hook qui impose une revue de code avant chaque commit.
Puis crée la CI GitHub Actions : lint, types, tests unitaires, build, et un job pgTAP (supabase test db).
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-14 | Activer Rule Smith : règles de code du projet tirées d'`AGENTS.md`. | — | J.3, ADR-13 |
| T-15 | Installer le hook Rule Smith de revue obligatoire avant chaque commit. | — | — |
| T-16 | CI GitHub Actions sur chaque PR et sur `main` : lint, types, vitest, build, `supabase test db`. | — | TRA-02, ADR-13 |

Terminé quand :

- [ ] Les règles Rule Smith sont commitées et citées dans `AGENTS.md`.
- [ ] Un commit avec une violation volontaire (couleur en dur, import interdit) est bloqué par la revue.
- [ ] La CI est verte sur `main` et rouge sur une PR qui casse le lint.

### E3 — Remise des documents et vérification

Objectif : l'agent connaît le périmètre, les noms et les règles avant d'écrire la première migration.

Thibaut donne : `docs/referentiel.md`, `docs/architecture.md` en entier, `docs/prd.md`, `docs/inventaire-ecrans.md`.

```text
Lis en entier docs/referentiel.md, puis docs/architecture.md, docs/prd.md et docs/inventaire-ecrans.md.
N'écris aucun code pendant cette étape.
Réponds aux 10 questions de vérification en citant la section du référentiel.
Puis liste chaque contradiction ou trou entre ces documents, avec sa référence exacte.
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-17 | Remettre les 4 documents et poser les 10 questions de vérification. | — | A à L |
| T-18 | L'agent liste les contradictions et les trous ; Thibaut tranche et publie une nouvelle rév. du référentiel. | — | L |
| T-19 | Compléter `AGENTS.md` : sections du référentiel à relire selon le type de tâche. | — | J.4 |

Questions de vérification :

| # | Question | Réponse attendue |
| --- | --- | --- |
| 1 | Quels modes de visite existent au MVP ? | `contact_only` et `on_request` (VIS-10) |
| 2 | Où vit l'adresse exacte d'un bien, et qui la lit ? | `property_private_location`, permission `property.exact_address`, jamais dans `public_api` (TRA-03, E.3) |
| 3 | Pourquoi aucun `agency_id` dans le JWT ? | Un membre peut appartenir à plusieurs agences ; la désactivation est immédiate (ADR-05) |
| 4 | Comment le site public trouve-t-il son agence ? | `proxy.ts`, puis `getAgencyByHost` en cache (ADR-02) |
| 5 | Quel est le tri « Recommandés » au MVP ? | Mis en avant, puis non périmés, puis périmés, par date de publication (H.7) |
| 6 | Quand un bien est-il masqué, et son statut change-t-il ? | À J+45 ; c'est un calcul, le statut ne change pas (H.3) |
| 7 | Qui est notifié d'une demande sur un bien sans agent ? | Les membres avec `inquiry.process` = all (I, ligne 3) |
| 8 | Que deviennent les visites d'un bien passé `rented` ? | Annulées par le système avec `property_unavailable` (H.9) |
| 9 | Combien de tables au MVP ? | 27 (E.8) |
| 10 | Comment un écran lit-il ses données ? | Par une fonction d'accès du module, fictive ou réelle selon `DIA_DATA_SOURCE` (ADR-21) |

Terminé quand :

- [ ] 10 réponses justes sur 10, chacune avec sa section.
- [ ] Chaque contradiction relevée est tranchée dans le référentiel ou close.
- [ ] Aucune ligne de code n'a été écrite pendant l'étape.

### E4 — Schéma, droits, types, seed et couche d'accès fictive

Objectif : la base du MVP existe avec ses droits, ses fonctions publiques, ses types et des données de démo. Les écrans recevront ainsi des données de la forme exacte des vraies.

Thibaut donne : les sections D à I du référentiel, ADR-03, ADR-05, ADR-21, et les listes de départ validées (L-3) ou celles de H.11 en attendant.

```text
Lis docs/referentiel.md sections D à I, et ADR-03, ADR-05, ADR-21.
Écris les migrations du MVP dans supabase/migrations/, préfixées par module : tous les enums avec toutes leurs valeurs (v1 à v3 comprises), 27 tables, contraintes, triggers,
fonctions private.*, politiques RLS, schéma public_api. Écris les tests pgTAP. Génère les types TypeScript.
Écris le seed (supabase/seed.sql et supabase/seed/*.csv) et scripts/seed-demo.ts.
Puis, dans chaque module, crée les fonctions d'accès data/index.ts avec mock.ts (données tirées du seed)
et supabase.ts (non branché), choisies par DIA_DATA_SOURCE. N'écris aucun écran.
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-20 | Migrations : tous les enums avec toutes leurs valeurs, celles de v1 à v3 comprises (D.2 ; le code MVP ne les utilise pas), et 27 tables, avec contraintes et index. | — | D.2, E.1 à E.8 |
| T-21 | Fonctions `private.is_member`, `private.has_perm`, `private.my_member_id` ; politiques RLS de chaque table ; portée `own` ; politiques des buckets `property-media` et `agency-assets`. | — | TRA-02, TRA-03, ACC-04, ADR-05, D.4, G.3 |
| T-22 | Triggers : référence `{ref_prefix}-0000`, 30 photos et 1 couverture, `max_featured`, dernier gestionnaire actif, `private.audit(...)`, `contact_event` d'étape, exclusion des visites qui se chevauchent pour un agent. | — | BO-04, BO-11, BO-13, VIS-06, H.4, H.6, H.10, F.5 |
| T-23 | Schéma `public_api` : les 9 fonctions MVP de E.9, et `rate_limit`. | — | PUB-01, PUB-02, PUB-03, PUB-08, PUB-14, PUB-15, TRA-03, TRA-07, ADR-03 |
| T-24 | pgTAP : chaque table de `public` a RLS et une politique ; `anon` refusé sur `property` et `property_private_location` ; un membre de l'agence A ne lit rien de B. | — | TRA-02, TRA-03 |
| T-25 | Types générés dans `src/lib/supabase/types.ts` ; la CI échoue s'ils ne sont plus à jour. | — | ADR-21 |
| T-26 | Seed : rôles et permissions ; Lomé, ses 22 quartiers, 9 types, 15 caractéristiques ; 2 agences de démo, 3 membres (un par rôle), dont un membre des 2 agences ; biens, demandes, visites et contacts dans chaque statut MVP. | — | G.1, G.2, H.11, BO-23, F.1 à F.5, J.5, L-3 |
| T-27 | Couche d'accès : fonctions par module (ex. `getProperties()`), `mock.ts` typé par les types générés, `supabase.ts` non branché ; `src/server/public/*` typé sur `public_api`. | — | ADR-21, ADR-03, J.6 |
| T-28 | CI : migrations appliquées à la base démo à chaque fusion sur `main`. | — | J.5 |

Terminé quand :

- [ ] `supabase db reset` passe de zéro, seed compris.
- [ ] `supabase test db` est vert, et les 27 tables ont RLS activée.
- [ ] Les types générés sont commités et à jour.
- [ ] Avec `DIA_DATA_SOURCE=mock`, chaque fonction d'accès renvoie des données qui passent `tsc` contre les types générés.
- [ ] Le seed couvre chaque statut MVP de F.1, F.2, F.3 et F.5, dont un bien périmé (J+30) et un bien masqué (J+45).
- [ ] Thibaut a validé les listes de départ, ou L-3 reste noté ouvert.

### E5 — Design system

Objectif : le thème MUI et les composants DIA du MVP existent et se voient sur une page de test, avant le premier écran.

Thibaut donne : `design/tokens.json` et `design/icons/*.svg`, exportés de l'artefact « DIA — Design System », avec ADR-06 et H.10.

```text
Lis ADR-06 et H.10 du référentiel.
Construis le thème MUI v9 (cssVariables: true) depuis design/tokens.json, sans aucune valeur en dur.
Branche AppRouterCacheProvider (@mui/material-nextjs/v16-appRouter) et BrandThemeProvider (2 couleurs + logo d'agence).
Recrée sur MUI, dans src/components/dia/, les composants DIA du MVP (liste fermée du plan, E5 ; référentiel J.8), avec les icônes de design/icons.
Écris les fonctions de format de H.10. Crée une page de test, hors production, qui montre chaque composant dans tous ses états.
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-29 | Exporter les tokens et les icônes dans `design/` (Thibaut). | — | ADR-06, J.4 |
| T-30 | Thème MUI v9 `cssVariables: true` construit depuis `design/tokens.json` ; `AppRouterCacheProvider`. | — | ADR-06, J.3 |
| T-31 | `BrandThemeProvider` : couleur principale, couleur secondaire et logo de l'agence ; contraste ≥ 4,5:1 contrôlé. | — | PUB-11, BO-12, ADR-06 |
| T-32 | Composants DIA dans `src/components/dia/`, icônes DIA en SVG, aucun pack d'icônes tiers. | — | ADR-06, J.3 |
| T-33 | Formats : FCFA entiers, téléphone E.164, dates et heures en français, fuseau `Africa/Lome`. | — | TRA-08, H.10 |
| T-34 | Page de test des composants : chaque composant, chaque état, à 360 px et sur ordinateur, avec la marque des 2 agences de démo. | — | TRA-05 |

Composants DIA à recréer sur MUI (T-32) : liste fermée de 68, exportée de l'artefact « DIA — Design System » (référentiel J.8) : AuthCard, Avatar, Banner, BookingCard, BottomBar, Button, Calendar, Checkbox, ChecklistCard, Chip, ConsentBanner, ContactActions, CopyField, DataTable, DeadlineTag, DescriptionList, DetailHeader, EmptyState, FeatureList, FiltersDrawer, FormActions, FormSection, Hero, Icon, IconButton, InstallPrompt, LegalPage, Menu, MessagePreview, Motif, NotificationItem, OfflineBanner, PageHeader, Pagination, PasswordField, PermissionMatrix, PhoneCodeInput, PhotoGallery, PhotoUploader, PriceBreakdown, PropertyCard, PropertyForm, ReasonChooser, ReorderList, SearchBar, SearchField, SegmentedControl, Select, SettingsNav, Sheet, Sidebar, SiteFooter, SiteHeader, Skeleton, SlotPicker, StatCard, StatusPill, Stepper, Switch, SystemPage, Tabs, TextField, Timeline, Toast, TopBar, VisitModeChooser, VisitSummary, WeekCalendar.

En E5, seuls ceux qu'utilisent les écrans MVP sont obligatoires. SlotPicker, PhoneCodeInput, BookingCard, PriceBreakdown, WeekCalendar, Calendar, InstallPrompt, OfflineBanner, PermissionMatrix et ConsentBanner arrivent avec leur version (v1 et suivantes).

Terminé quand :

- [ ] La page de test montre chaque composant DIA requis au MVP dans chacun de ses états.
- [ ] Aucune couleur, taille ou police n'est écrite en dur hors du thème.
- [ ] Passer d'une agence de démo à l'autre change les couleurs et le logo.
- [ ] Un test unitaire refuse une couleur de contraste inférieur à 4,5:1.
- [ ] Les tests de format de TRA-08 passent : « 150 000 FCFA », « 05/12/2026 », « 14 h 30 ».
- [ ] À 360 px, toutes les cibles tactiles de la page de test mesurent au moins 44 px.

### E6 — Toutes les interfaces du MVP sur données fictives

Objectif : les 59 écrans du MVP existent, se parcourent de bout en bout sur données fictives et sont propres sur mobile et sur ordinateur. Largeur cible (H.10) : site public d'abord à 360 px ; back-office à partir de 1280 px, utilisable jusqu'à 360 px avec une navigation basse. Aucune fonctionnalité réelle n'est branchée.

Thibaut donne : `docs/inventaire-ecrans.md` (états, textes et points d'entrée de chaque écran), la section C du référentiel, un espace à la fois, dans l'ordre des lots ci-dessous.

```text
Construis les écrans de l'espace <nom de l'espace> : <liste des ID>.
Lis leurs lignes dans docs/inventaire-ecrans.md (états, textes, points d'entrée) et leurs exigences dans docs/referentiel.md.
Utilise seulement les composants de src/components/dia et les fonctions d'accès des modules (DIA_DATA_SOURCE=mock).
Aucun appel direct à Supabase dans un écran. Masque ce que le rôle courant n'a pas le droit de faire (G.2).
Vérifie chaque écran à 360 px et à 1280 px (largeur cible de H.10), puis arrête-toi pour ma revue.
```

| ID | Espace | Écrans | Exigences |
| --- | --- | --- | --- |
| T-35 | Pages système | E-01, E-02, E-03, E-04, E-05 | TRA-01, ACC-02, ACC-03 |
| T-36 | Mesure de performance (spike) : P-01 et P-03 en MUI, Lighthouse mobile en CI | P-01, P-03 | TRA-04, ADR-18, L-5 |
| T-37 | Site public, lecture | P-01, P-02, P-03, P-04, P-07, P-08, C-08 | PUB-01 à PUB-05, PUB-08 à PUB-11, PUB-13, PUB-15, VIS-02, TRA-05 |
| T-38 | Site public, formulaires | P-05, P-06, P-10, P-11 | PUB-06, PUB-07, PUB-14, VIS-10, TRA-06 |
| T-39 | Accès au back-office et cadre (en-tête, menu, cloche, menu utilisateur) | B-01, B-02, B-03, B-04, B-68, B-07, B-08 | ACC-01 à ACC-05, BO-23 |
| T-40 | Tableau de bord | B-05, B-06, B-09 | BO-01, BO-15, NOT-02 |
| T-41 | Biens | B-10, B-11, B-12, B-13, B-14, B-15, B-16 | BO-02 à BO-05, VIS-02, TRA-07 |
| T-42 | Demandes et visites simples | B-20, B-21, B-22, B-23, B-25, B-26, B-29, B-67 | BO-07, BO-08, NOT-03, PUB-07 |
| T-43 | Contacts | B-30, B-31, B-32, B-33, B-66 | BO-09, BO-20, VIS-06, TRA-06 |
| T-44 | Catalogue et quartiers | B-37, B-38, B-39, B-40, B-41, B-42 | BO-06, BO-19 |
| T-45 | Équipe | B-43, B-44, B-45 | BO-11, ACC-03, ACC-04 |
| T-46 | Réglages | B-53, B-54, B-55, B-56 | BO-12, VIS-02, VIS-10, PUB-11, PUB-15 |
| T-47 | Navigation : sélecteur de rôle fictif en développement ; test Playwright qui suit chaque point d'entrée de la section C | les 59 écrans MVP | TRA-05, G.2 |
| T-48 | Revue visuelle de Thibaut, écran par écran, sur mobile et sur ordinateur, puis corrections | les 59 écrans MVP | TRA-05 |

Terminé quand :

- [ ] Les 59 écrans MVP de la section C s'ouvrent sur données fictives.
- [ ] Le test de navigation passe : chaque point d'entrée mène à son écran.
- [ ] À 360 px, aucun écran P-* ne défile horizontalement et les cibles tactiles mesurent au moins 44 px.
- [ ] Avec chacun des 3 rôles, les actions interdites par G.2 sont masquées.
- [ ] Aucun écran n'importe un client Supabase (lint des frontières).
- [ ] L-5 est tranché sur la mesure, et le contrôle Lighthouse de P-03 tourne en CI.
- [ ] Thibaut a validé chaque écran sur mobile et sur ordinateur.

### E7 — Brancher les fonctionnalités, parcours par parcours

Objectif : chaque parcours fonctionne de bout en bout sur la vraie base, prouvé par les critères de la section K. Les écrans d'E6 ne changent pas : seule l'implémentation des fonctions d'accès passe de `mock.ts` à `supabase.ts`.

Thibaut donne : un parcours à la fois, avec ses exigences, leurs critères (section K) et les règles F, H et I concernées.

```text
Branche le parcours <nom> : <liste des écrans>.
Lis les exigences citées, leurs critères dans la section K et les règles F, H et I concernées.
Écris d'abord les tests (pgTAP et Playwright) qui traduisent ces critères.
Puis écris l'implémentation supabase.ts des fonctions d'accès, les Server Actions et les routes nécessaires.
Ne modifie aucun écran ; si un écran doit changer, signale-le-moi avant.
Les tests tournent avec DIA_DATA_SOURCE=supabase.
```

| ID | Parcours | Écrans | Exigences |
| --- | --- | --- | --- |
| T-49 | Ouverture d'agence par `scripts/create-agency.ts` : agence, domaine principal, réglages, catalogue et quartiers copiés, invitation du premier gestionnaire ; `docs/runbooks/creer-agence.md` | B-04 | PLAT-04, BO-06, BO-19 |
| T-50 | Auth des membres et invitations par e-mail : connexion, mot de passe oublié, invitation, choix d'agence, profil, équipe, désactivation immédiate | B-01, B-02, B-03, B-04, B-07, B-08, B-68, B-43, B-44, B-45, E-05 | ACC-01 à ACC-05, BO-11, BO-23, NOT-01 |
| T-51 | Biens et photos : catalogue et quartiers, assistant en 5 étapes, envoi par URL signée, transitions F.1, mise en avant, journal d'audit, suppression des fichiers 30 jours après l'archivage (tâche quotidienne à 03:30) | B-10 à B-14, B-37 à B-42 | BO-02, BO-03, BO-04, BO-06, BO-13, BO-19, TRA-03 |
| T-52 | Site public et demandes : `public_api`, Turnstile et limites (purge de rate_limit chaque jour à 03:00), contact dédoublonné, compteurs, aperçu Open Graph, traitement des demandes | P-01 à P-08, P-10, P-11, C-08, B-20, B-21, B-22 | PUB-01 à PUB-11, PUB-13 à PUB-15, VIS-02, VIS-06, BO-07, TRA-06, TRA-07 |
| T-53 | Conversion en visite et contacts : visite `assigned`, statut, annulation, étapes du contact, anonymisation, liens WhatsApp, bien devenu indisponible (H.9) | B-23, B-25, B-26, B-29, B-67, B-30 à B-33, B-66 | BO-07, BO-08, BO-09, BO-20, VIS-06, NOT-03, TRA-06 |
| T-54 | Notifications : table `notification`, `/api/jobs/notifications` appelée par pg_cron, `EmailSender`, centre in-app, lignes MVP de la matrice I ; cartes du tableau de bord | B-06, B-09, B-21, B-25 | NOT-01, NOT-02, BO-01, ADR-09, ADR-10 |
| T-55 | Fraîcheur 30 j : job pg_cron de 06:00 UTC, confirmation, notifications I-9 et I-10, masquage public à J+45 | B-11, B-15, B-16, E-01 | BO-05, TRA-01 |
| T-56 | Réglages : identité et logo, domaine en lecture, mode de visite et frais, textes légaux, premiers pas ; invalidation du cache du site | B-05, B-53, B-54, B-55, B-56 | BO-12, BO-13, BO-15, VIS-10, PUB-11, PUB-15 |
| T-57 | Tests d'isolation RLS : pour chaque table MVP, un membre de A ne lit rien de B et ne peut rien y écrire ; membre désactivé refusé ; `anon` limité à `public_api` | — | TRA-02, TRA-03, ACC-04 |
| T-58 | Parcours e2e Playwright : un test par critère de la section K, en CI sur la base de démo | les 59 écrans MVP | toutes les exigences MVP de K |

Terminé quand :

- [ ] Pour chaque parcours, les critères K de ses exigences passent en test automatique.
- [ ] Le diff de chaque parcours ne touche aucun fichier d'écran, sauf exceptions validées par Thibaut.
- [ ] Les tests d'isolation passent pour les 27 tables.
- [ ] Une demande réelle déclenche un e-mail reçu en moins de 2 min (NOT-01).
- [ ] La démo tourne sur `app.demo.<domaine-dia>` avec `scripts/seed-demo.ts`.

### E8 — Préparation du pilote et mise en ligne

Objectif : le pilote tourne en production pour 1 à 2 agences en marque blanche, et toutes les conditions de sortie du MVP (A.1) sont remplies.

Thibaut donne : les accès de production, le CSV des biens de chaque agence pilote, l'avis du juriste. Il fait lui-même T-59, T-60, T-64 et T-66.

```text
Prépare la production sans toucher aux écrans ni au schéma, sauf correctif que je valide.
Branche Sentry (@sentry/nextjs). Écris la route /api/jobs/backup-media et la sauvegarde hebdomadaire de ADR-19.
Écris scripts/import-properties.ts : import des biens d'une agence depuis un CSV, photos comprises, en respectant F.1 et H.4.
Rédige docs/runbooks/domaine.md et docs/runbooks/restauration.md.
```

| ID | Tâche | Écrans | Références |
| --- | --- | --- | --- |
| T-59 | Passer Vercel en Pro (dès qu'une démo est montrée à une agence, même avant E8) ; créer le projet `dia-prod` ; passer Supabase en Pro. | — | ADR-12, J.5 |
| T-60 | Domaine de chaque agence pilote : ajout à la main dans Vercel, DNS chez l'agence, domaine principal dans `agency_domain` ; `docs/runbooks/domaine.md`. | B-54 | PUB-10, PUB-11, ADR-02, ADR-14 |
| T-61 | SMTP de production vérifié (SPF, DKIM), expéditeur sur le domaine DIA. | B-04, B-02 | NOT-01, ADR-20 |
| T-62 | Sentry et alertes (`SENTRY_DSN`, `ALERT_EMAIL`). | E-03 | J.3, J.6 |
| T-63 | Sauvegardes : dump hebdomadaire et copie des médias ; restauration testée dans un projet neuf ; `docs/runbooks/restauration.md`. | — | TRA-09, ADR-19 |
| T-64 | Validation par le juriste : compteurs sans cookie, textes légaux par défaut (docs/textes-mvp.md, T-68), consentement oral, anonymisation. | P-08, B-66 | L-4, ADR-22, PUB-15, TRA-06, BO-20 |
| T-65 | Import des biens existants par `scripts/import-properties.ts`. | B-10 | BO-02, H.4, F.1 |
| T-66 | Ouverture des agences pilotes par `create-agency.ts`, puis formation de leurs membres. | B-04, B-05 | PLAT-04, BO-15 |
| T-67 | Mise en ligne : étiquette `vX.Y.Z`, migrations de production par la CI, critères K rejoués sur la production. | — | J.5, K |

Terminé quand :

- [ ] Vercel Pro et Supabase Pro sont actifs ; `dia-prod` se déploie par étiquette.
- [ ] Le site de chaque agence pilote répond sur son domaine principal.
- [ ] Invitation et réinitialisation sont reçues en production (SPF et DKIM valides).
- [ ] La restauration dans un projet neuf réussit, photos comprises, en moins de 4 h.
- [ ] L'avis écrit du juriste est reçu et ses corrections sont faites.
- [ ] Sentry reçoit une erreur de test.
- [ ] Les biens existants sont importés et vérifiés par chaque agence.
- [ ] Les critères K sont verts sur la production.
- [ ] Les membres des agences pilotes sont formés et connectés.

## v1, v2, v3

Après le MVP, chaque version se livre en lots, dans l'ordre des tableaux. « Interfaces d'abord » vaut pour le MVP seulement : en v1, v2 et v3, chaque lot enchaîne migration et types, écrans sur données fictives, branchement et tests, avant le lot suivant.

### v1

Condition d'entrée : le MVP est sorti, toutes les conditions de A.1 sont remplies et le pilote tourne en production.

| Lot | Contenu | Exigences | Écrans |
| --- | --- | --- | --- |
| 1 | Fondation v1 : 8 tables, colonnes v1 (les valeurs d'enum existent depuis le MVP), modules `booking` et `payments` | — (E.8, J.2) | — |
| 2 | Créneaux et absences | VIS-01, VIS-09, VIS-14 | B-57, B-48, B-49 |
| 3 | Visites complètes au back-office | BO-24 | B-24, B-27, B-28 |
| 4 | Compte visiteur et SMS (agrégateur choisi d'abord, L-7) | VIS-11, ACC-06, NOT-04 | C-01, C-06, C-07, C-08 |
| 5 | Réservation et gestion de sa visite | PUB-17, VIS-04, VIS-08, VIS-12 | P-12, P-16, C-02, C-03, C-04, C-05 |
| 6 | Paiement FedaPay, bac à sable d'abord | VIS-03, VIS-05, VIS-07, VIS-13 | P-13, P-14, P-15, B-59 |
| 7 | Paiements et remboursement manuel | BO-10 | B-34, B-35, B-36 |
| 8 | Espace agent (PWA) | AG-01 à AG-06, AG-09 | A-01 à A-06, E-07 |
| 9 | Carte (tuiles choisies d'abord, L-8) | PUB-12 | P-03 |
| 10 | Accueil v1 et consultation du journal | BO-17, BO-18 | B-06, B-63, B-64 |

### v2

Condition d'entrée : les conditions de sortie de la v1 (A.1) sont remplies : agrégateur SMS choisi et mesuré sur Togocom et Moov, FedaPay testé en bac à sable (VIS-07), tuiles de carte choisies (L-8).

| Lot | Contenu | Exigences | Écrans |
| --- | --- | --- | --- |
| 1 | Console plateforme et site suspendu | PLAT-01, PLAT-02, PLAT-03, PLAT-05 | S-01 à S-06, E-06 |
| 2 | Rôles personnalisés | BO-14 | B-46, B-47 |
| 3 | Propriétaire en lecture | PRO-01, PRO-04, PRO-05, PRO-06, ACC-07 | O-01, O-02, O-03, O-06, B-50, B-51, B-52 |
| 4 | Agent : biens à confirmer et relances | AG-07, AG-08 | A-07, A-08, A-09 |
| 5 | Modèles et préférences de notification, notification web | BO-16, NOT-05 | B-60, B-61, B-62, A-05 |
| 6 | Import en libre-service et domaine par API | BO-21, BO-22 | B-65, B-54, S-04 |

### v3

Condition d'entrée : les conditions de sortie de la v2 sont remplies et le périmètre de la plateforme centrale est spécifié. Sortie de la v2 (A.1) : la console a ouvert au moins une agence sans script ; au moins un propriétaire d'une agence pilote suit ses biens dans son espace ; un rôle personnalisé est utilisé ; tous les critères d'acceptation des exigences v2 passent.

| Lot | Contenu | Exigences | Écrans |
| --- | --- | --- | --- |
| 1 | Dépôt et validation des biens par les propriétaires | PRO-02, PRO-03 | O-04, O-05, B-17, B-18, B-19 |
| 2 | Recommandation, consentement et suivi par session | REC-01, REC-02, PUB-16 | S-07, P-09, P-02, P-03 |
| 3 | Plateforme centrale (marketplace) | périmètre à spécifier | — |

## Ce qu'on reporte si le temps manque

Si le temps manque, on reporte en v1 dans l'ordre du tableau, les exigences Should d'abord. Chaque report d'une exigence Must est une décision de Thibaut, écrite dans le référentiel.

| Ordre | Ce qu'on reporte | Écrans | Exigences | Prio. | En attendant |
| --- | --- | --- | --- | --- | --- |
| 1 | Aperçu Open Graph des fiches | P-03 | PUB-10 | Should | Lien partagé sans aperçu riche |
| 2 | Compteurs journaliers et leur affichage | B-11 | TRA-07, PUB-09 (comptage seul) | Should | Bouton WhatsApp gardé, sans comptage |
| 3 | Page « Premiers pas » | B-05 | BO-15 | Should | Thibaut accompagne l'ouverture de chaque agence (T-66) |
| 4 | Mise en avant | B-14 | BO-04 | Must | Tri par date seul ; la rubrique « À la une » vide est masquée (PUB-01) |
| 5 | Modification du catalogue et des quartiers par l'agence | B-38, B-40, B-42 | BO-06, BO-19 | Must | Listes en lecture ; Thibaut modifie le seed à la demande |
| 6 | Choix d'agence | B-68 | BO-23 | Must | Seulement si aucun membre pilote n'appartient à 2 agences ; le modèle multi-agences reste (ADR-05) |

Ne se reporte jamais :

- Isolation et droits : RLS, tests pgTAP, adresse exacte jamais publique (TRA-02, TRA-03, ACC-04).
- Anti-spam et consentement des formulaires publics (PUB-14, TRA-06).
- Demande de visite et sa conversion en visite simple (PUB-07, BO-07, BO-08).
- Fraîcheur 30 + 15 jours avec ses écrans B-15 et B-16 (BO-05).
- Écriture du journal d'audit et anonymisation des contacts (BO-13, BO-20).
- Pages système, formats, 360 px et budget de performance (TRA-01, TRA-04, TRA-05, TRA-08).
- Sauvegardes testées, avis du juriste et SMTP vérifié (TRA-09, L-4, ADR-20).
- Revue Rule Smith avant chaque commit et CI verte.

## Questions ouvertes

Deux réponses manquent pour dater le plan : la capacité hebdomadaire de Thibaut et la date de la première démo.

Questions du plan :

- [ ] Combien d'heures par semaine Thibaut consacre-t-il à DIA ? Sans ce chiffre, aucune date ne se pose sur E0 à E8.
- [ ] Quand a lieu la première démo à une agence ? Elle déclenche Vercel Pro (ADR-12) et dit si la démo montre E6 (données fictives) ou E7 (données réelles).
- [ ] Quels sont le contenu et le format de la formation des agences pilotes (T-66) ?

Points L du référentiel qui bloquent une étape :

| Point | Sujet | Bloque | Qui tranche |
| --- | --- | --- | --- |
| L-1 | Fournisseur d'e-mail : Brevo ou Resend | E0 (T-02) | Thibaut |
| L-2 | Nom du domaine DIA | E0 (T-01) | Thibaut et l'associé |
| L-3 | Listes de départ : quartiers, types, caractéristiques | E4 (T-26) | L'associé, avec les 2 agences pilotes |
| L-4 | Validation juridique | E8 (T-64) | Juriste local |
| L-5 | Pages publiques en MUI ou en HTML + variables CSS | E6 (T-36, avant T-37) | Thibaut, sur la mesure |
| L-6 | `visit.be_assigned` par défaut pour le Gestionnaire | E4 (T-26, seed de G.2) et E6 (T-42) | Thibaut, avec les pilotes |
| L-7 | Agrégateur SMS et indicatifs autorisés | v1, lot 4 | Thibaut |
| L-8 | Fournisseur de tuiles OSM | v1, lot 9 | Thibaut |
