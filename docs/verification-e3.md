# Vérification E3 — compréhension des documents

Date : 6 déc. 2026. Documents lus en entier : `docs/referentiel.md` (rév. 2), `docs/architecture.md`, `docs/prd.md`, `docs/inventaire-ecrans.md`, puis `docs/plan.md` (E0 à E6). Aucun code n'a été écrit pour cette étape.

Contrôles chiffrés refaits par script sur les tableaux des documents, tous concordants : 98 exigences (MVP 51, v1 26, v2 16, v3 5), 120 écrans (MVP 59, v1 31, v2 23, v3 7), répartition par espace de l'inventaire, 27 tables MVP (E.8, J.2), 68 composants DIA (liste J.8 = dossiers de `design/components/`), 22 quartiers, 9 types, 15 caractéristiques (H.11), 59 écrans MVP tous repris par les lots de E6.

## Les 10 questions

| # | Réponse | Section |
|---|---|---|
| 1 | Deux modes au MVP : `contact_only` (« Une question ») et `on_request` (« Demander une visite », défaut). `slots` existe dans l'enum mais n'est ni proposé ni utilisable avant la v1. | VIS-10, PUB-13, D.2, E.1 (`agency_settings`) |
| 2 | Dans `property_private_location` (adresse, notes d'accès ; GPS exact en v1), lue et écrite avec `property.exact_address` (Gestionnaire et Secrétariat : tous les biens ; Agent : `own`, soit ses biens ou une visite affectée à ± 24 h). Cette table n'apparaît jamais dans `public_api`, ni dans le HTML ou un JSON public. | TRA-03, E.3, G.2, G.3, ADR-03 |
| 3 | Un utilisateur peut appartenir à plusieurs agences avec un rôle par agence ; un `agency_id` dans le jeton ne dirait pas laquelle. De plus, un membre désactivé doit être refusé à sa requête suivante, sans attendre l'expiration du jeton. Les politiques RLS lisent donc `membership` (`private.is_member`, `private.has_perm`, index `(user_id, agency_id)`). | ADR-05, BO-23, ACC-04, D.4 |
| 4 | `proxy.ts` réécrit tout hôte différent de `NEXT_PUBLIC_APP_HOST` vers `app/sites/[site]/…` sans lire la base ; le layout appelle `getAgencyByHost(host)` (`'use cache'`, `cacheTag('host:'+host)`, `cacheLife('hours')`), qui lit `public_api.get_agency_by_host`. Hôte inconnu : E-01. | ADR-02, 7.3 de l'architecture, E.9 |
| 5 | Trois groupes : (1) mis en avant actifs et non périmés, (2) autres non périmés, (3) périmés (J+30 à J+45). Dans chaque groupe, `published_at` décroissant. Pas de score avant la v3. | H.7, PUB-03, H.6 |
| 6 | Masqué quand `availability_confirmed_at` a plus de 45 jours, sur un bien `published` ou `reserved`. C'est un calcul (`is_hidden`) : le statut ne change jamais. L'URL publique donne E-01 ; une confirmation (`property.confirm`) le rend visible aussitôt. | H.3, F.1, D.1 |
| 7 | L'agent du bien, s'il existe, est actif et a `inquiry.read` ; sinon les membres avec `inquiry.process` = `all` (Gestionnaire et Secrétariat). E-mail et in-app dans les deux cas. | I-3, G.2, NOT-01 |
| 8 | Elles passent `cancelled` par le système (`cancelled_by = system`, `cancel_reason = property_unavailable`) ; notification in-app + e-mail à l'agent de chaque visite et aux membres avec `visit.assign` ; B-25 propose le lien WhatsApp d'excuse. Les demandes ouvertes restent ouvertes. Le masquage J+45 ne déclenche pas cette règle. | H.9, F.1, F.3 |
| 9 | 27 tables au MVP (35 en v1, 41 en v2, 42 en v3). | E.8, J.2 |
| 10 | Par une fonction du module (`src/modules/<module>/data/index.ts`), qui choisit `mock.ts` ou `supabase.ts` selon `DIA_DATA_SOURCE`, lu une seule fois à cet endroit. Le site public lit par `src/server/public/*` typé sur `public_api`. Aucun écran n'importe un client Supabase. | ADR-21, ADR-03, 5 de l'architecture, J.4 |

## Contradictions, trous et ambiguïtés

Règle de priorité appliquée : référentiel, puis architecture, puis plan (`workflow.md §When Blocked`). Je ne modifie pas les documents 1 à 4 ; chaque choix provisoire est consigné dans `docs/decisions-agent.md`. La colonne « Décision » demande à Thibaut de confirmer ou de corriger le référentiel (T-18).

| # | Où | Constat | Choix provisoire | Décision |
|---|---|---|---|---|
| 1 | ADR-19, 7.4 et 11 de l'architecture, J.4 et J.6 du référentiel | Les documents parlent de `supabase/config.toml` ; la CLI Supabase 3 utilise `supabase/config.jsonc`. | `config.jsonc` (déjà en place). | À corriger dans les 3 documents |
| 2 | ADR-02, 7.2 ; H.10 (« un slug différent redirige en 301 ») | Le proxy ne lit pas la base, donc la redirection vers le domaine principal se fait dans le layout. Next.js n'y émet que 307 ou 308 (`permanentRedirect` = 308) ; un 301 exact demanderait une lecture en base dans le proxy ou une règle statique. | 308 (permanent, même effet pour les moteurs de recherche). | À accepter, ou à reformuler « redirection permanente » |
| 3 | E.9 : « Toutes ces fonctions prennent `p_agency` » | `get_agency_by_host(p_host)` n'en prend pas (elle sert justement à le trouver). | Exception admise pour cette seule fonction. | Reformuler E.9 |
| 4 | ADR-13, 5 de l'architecture : « une écriture qui traverse deux modules passe par une fonction du module cible » ; 6.1 | `public_api.submit_inquiry` écrit seule dans `rate_limit` (platform), `contact` et `inquiry` (crm), `property_daily_stats` (catalog, par trigger) et `notification` (notifications). La règle vise le TypeScript (frontières ESLint) ; en SQL, le propriétaire de la fonction n'est pas désigné. | Propriétaire : `crm`. Elle appelle `private.notify` (notifications) et une fonction de limite (platform) ; la migration est préfixée `crm`. | **À trancher** (règle de module en SQL) |
| 5 | E.3 `commission_value numeric(10,2)` ; règles communes de E (« montants en `integer` FCFA ») | Pour `commission_kind = amount`, la valeur est un montant FCFA, donc devrait être entière ; pour `percent` et `months`, une décimale se justifie. | Garder `numeric(10,2)` ; CHECK : valeur entière quand `kind = amount`. | Confirmer |
| 6 | H.10 « espace insécable fine » ; TRA-08 « 150 000 FCFA » | `Intl.NumberFormat('fr-FR')` produit U+202F entre les milliers ; l'espace avant FCFA n'est pas fixée. Un test de chaîne exacte dépend du caractère. | Milliers U+202F, espace U+00A0 avant FCFA ; les tests comparent ces caractères exacts. | Confirmer |
| 7 | D.4 du référentiel / 9.8 de l'architecture | `private.audit(...)` et `private.notify(...)` sont dans l'architecture, absentes de D.4. | Les créer au MVP (T-22, T-23). | Ajouter à D.4 |
| 8 | BO-12 (B-54 : « lecture seule + demander un changement ») | Aucun écran, table, notification ni coordonnée de l'équipe DIA ne porte cette demande. | B-54 affiche le domaine et un bouton « Demander un changement » qui ouvre un e-mail préparé vers une adresse provisoire de `src/i18n/fr.ts`. | **À trancher** : où part la demande |
| 9 | ADR-02, 8.2 | Le site public lit `public_api` avec la clé publiable, mais `src/lib/supabase/server.ts` dépend des cookies, incompatibles avec `'use cache'`. Aucun client sans cookie n'est prévu. | Un client sans cookie dans `src/server/public/` (ni `server.ts`, ni clé secrète). | Confirmer |
| 10 | Plan E0 (« L-1 et L-2 écrits dans `AGENTS.md` ») | Ni le fournisseur d'e-mail ni le nom de domaine DIA ne figurent dans `AGENTS.md`. | Valeurs factices (`dia.localhost`, `EMAIL_PROVIDER=brevo`) dans `.env.example`. | Thibaut tranche L-1 et L-2 |
| 11 | Plan E0 (T-68) ; J.9 | `docs/textes-mvp.md` n'existe pas dans le dépôt. | Textes provisoires clairs dans `src/i18n/fr.ts` ; les textes légaux portent `// À VALIDER : juriste`. | Livrer T-68 |
| 12 | Plan E6 (« arrête-toi pour ma revue » après chaque espace) | `PROMPT.md` demande de ne s'arrêter qu'à la fin de E6. | `PROMPT.md` (instruction directe) l'emporte ; une ligne de journal par lot ; revue finale dans `docs/revue-e6.md`. | — |
| 13 | PRD, inventaire, architecture (introductions) | Renvois cassés (« dans le Doc », « l'Doc »), maquettes à d'anciens numéros (inventaire, fin). | Aucun effet sur le code ; l'ID de l'inventaire fait foi. | Corriger le texte |
| 14 | PRD F.5 | Résumé incomplet (transitions `new`/`visit_scheduled`/`visited` vers `lost` en v1). | Le référentiel F.5 l'emporte. | — |
| 15 | Inventaire P-05 / P-10 | Ajoute un lien WhatsApp de l'agence au message de limite atteinte ; H.10 ne donne que la phrase. | Phrase H.10 + lien (ajout compatible). | Confirmer |

## Ce qui est sans ambiguïté et utilisé tel quel

Noms de tables, colonnes et enums (E, D.2) ; permissions et portées (G.2, G.3) ; machines à états (F) ; règles H.1 à H.11 ; matrice I ; routes (J.4) ; modules et frontières (J.2) ; bibliothèques et versions (J.3, 12). Les valeurs d'enum de v1 à v3 sont créées dès la première migration (T-20) et ne sont pas utilisées par le code MVP.

## Critères de fin d'étape

- [x] 10 réponses sur 10, chacune avec sa section.
- [ ] Contradictions tranchées dans le référentiel : en attente de Thibaut (lignes 1 à 11 ci-dessus). Les choix provisoires sont dans `docs/decisions-agent.md` et n'empêchent pas E4.
- [x] Aucune ligne de code écrite pendant l'étape.
