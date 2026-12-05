# Dossier d'architecture — DIA (v0.2)

Dec 5, 2026 · @LEGUEDE Komlagan Thibaut Legrand

DIA est un monolithe modulaire Next.js 16 adossé à un seul projet Supabase : une instance sert toutes les agences, isolées par RLS. Le quoi est dans le Doc, les écrans dans l'Doc, l'ordre de construction dans le Doc. Les noms, tables, statuts et chiffres suivent le référentiel unique (rév. 2, `docs/referentiel.md`).

## 1. Objectifs et qualités

L'architecture sert un pilote de 1 à 2 agences en marque blanche sur le MVP, construit et exploité par un seul développeur. Six qualités décident des choix, dans cet ordre.

| Priorité | Qualité | Ce qu'elle impose | Mesure ou preuve |
| --- | --- | --- | --- |
| 1 | Isolation entre agences | `agency_id` sur toute table métier, RLS partout, droits lus dans `membership` (ADR-05) | Test pgTAP qui échoue si une table de `public` n'a pas de politique (TRA-02) |
| 2 | Confidentialité de l'adresse exacte | Table `property_private_location` séparée, accès anonyme par `public_api` seulement (ADR-03) | Test e2e : l'adresse de démo absente du HTML de P-03 (TRA-03) |
| 3 | Rapidité sur mobile et réseau lent | Rendu serveur, cache par hôte, photos réduites dans le navigateur | P-03 : LCP < 3 s, JS initial ≤ 200 Ko compressés, score ≥ 80 (TRA-04) |
| 4 | Fiabilité des paiements (v1) | Confirmation par webhook vérifié ou réconciliation, jamais par le navigateur (VIS-05, ADR-08) | Tests FedaPay en bac à sable (VIS-07) |
| 5 | Coût maîtrisé | Une instance pour toutes les agences ; services gérés (ADR-01, ADR-12) | 20 $ (Vercel Pro) + 25 $ (Supabase Pro) par mois au pilote, hors SMS |
| 6 | Simplicité pour un seul développeur | Un seul environnement d'exécution (routes Next), 4 modules au MVP, fournisseurs derrière des adaptateurs (ADR-09, ADR-10, ADR-13) | Pas d'Edge Functions en MVP ni en v1 |

| Partie prenante | Attente |
| --- | --- |
| Thibaut (développeur) | Une base simple à construire seul, testée, reprenable par un agent de code |
| Associé | Une démo convaincante, puis un pilote en production |
| Agences pilotes | Un site à leur marque et un back-office que leur équipe utilise |
| Visiteurs | Un site rapide sur téléphone, sans compte au MVP |

## 2. Contraintes

La pile est imposée : Next.js 16, Supabase, MUI v9 et Redux Toolkit, sur Vercel Pro.

| Type | Contrainte | Origine |
| --- | --- | --- |
| Technique | Next.js 16 (App Router, `proxy.ts`), Supabase (Postgres, Auth, Storage, Vault, pg\_cron), MUI v9, Redux Toolkit, TypeScript | Pile maîtrisée par le développeur |
| Technique | Un seul environnement d'exécution : routes Next. Pas d'Edge Functions en MVP ni en v1 | Décision technique du 5 déc. 2026 (ADR-09) |
| Technique | Thème MUI construit depuis `design/tokens.json`, export du design system « DIA » ; aucune autre feuille de style | ADR-06 |
| Technique | Noms techniques en anglais, interface en français ; correspondance dans le glossaire du référentiel (section D) | Décision technique du 5 déc. 2026 |
| Hébergement | Vercel Pro dès que la démo est montrée à une agence (Hobby interdit l'usage commercial) ; Hostinger mis de côté jusqu'après le pilote | Décision 12 (ADR-12) |
| Domaines | Back-office, espace agent, console et espace propriétaire sur `app.<domaine-dia>` ; sites d'agences sur sous-domaine ou domaine propre | Décision 11 (ADR-14) |
| E-mail | Fournisseur transactionnel à offre gratuite (Brevo ou Resend) en SMTP Supabase dès la fondation | Décision 12 (ADR-20) |
| Paiement (v1) | FedaPay, un compte par agence ; DIA n'encaisse jamais pour une agence | VIS-03 |
| Formats | Fuseau `Africa/Lome`, FCFA entiers, E.164 (+228 par défaut), dates en français | TRA-08 |
| Marché | Réseaux lents, téléphones d'entrée de gamme, écrans de 360 px ; WhatsApp très utilisé | TRA-04, TRA-05, NOT-03 |
| Juridique | Compteurs sans cookie, textes légaux par défaut, consentement oral et anonymisation à faire valider par un juriste local | L-4, avant la mise en production du pilote |
| Organisation | Un seul développeur, sans équipe d'exploitation ; travail avec un agent de code | Contexte du projet |

## 3. Contexte

DIA est le seul système construit ; il sert quatre types de personnes et s'appuie sur trois services externes, dont deux n'arrivent qu'en v1.

&#91;embedded content: contexte · DIA, 4 types d'utilisateurs, 3 services externes\]

Au MVP, seuls le visiteur, le membre d'agence et le fournisseur d'e-mail sont en jeu ; FedaPay et l'agrégateur SMS arrivent en v1.

| Acteur ou service | Ce qu'il échange avec DIA | Entrée | Version |
| --- | --- | --- | --- |
| Visiteur | Consulte le site de l'agence, envoie des demandes ; en v1, réserve et paie une visite | Domaine de l'agence (P-*, C-*) | MVP (sans compte) ; compte par numéro + code en v1 |
| Membre d'agence | Gère biens, demandes, visites, contacts, équipe, paramètres | `app.<domaine-dia>` (B-*, A-* en v1) | MVP |
| Propriétaire | Voit ses biens et leurs statistiques ; dépose des biens en v3 | `app.<domaine-dia>/proprietaire` | v2 |
| Super-admin | Crée, suspend et suit les agences par agrégats | `app.<domaine-dia>/console` ; script `create-agency.ts` au MVP | v2 (console) |
| Fournisseur d'e-mail (Brevo ou Resend, L-1) | Reçoit les e-mails d'Auth en SMTP et les notifications par API | SMTP Supabase Auth ; adaptateur `EmailSender` | MVP |
| FedaPay (compte de chaque agence) | Encaisse les frais de visite ; appelle le webhook de l'agence | API FedaPay ; `POST /api/webhooks/fedapay/[agencyId]` | v1 |
| Agrégateur SMS (L-7) | Envoie les codes de connexion et les SMS aux visiteurs | Send SMS Hook → `/api/auth/send-sms` ; adaptateur `SmsSender` | v1 |

## 4. Stratégie de solution

Un monolithe Next.js adossé à Supabase, avec la sécurité dans la base : c'est le plus petit système qui tient les six qualités pour un développeur seul.

| Sujet | Choix | Pourquoi | ADR |
| --- | --- | --- | --- |
| Structure | Une application Next.js, un projet Supabase, un dépôt ; monolithe modulaire (4 modules au MVP) | Un seul déploiement ; pas de structure vide | ADR-01, ADR-13 |
| Agence d'une requête | `proxy.ts` réécrit l'hôte vers `app/sites/[site]` sans lire la base ; le layout résout l'agence en cache | Un site par agence sans copie par agence ; pages en cache | ADR-02 |
| Domaines | Domaine applicatif unique pour les espaces connectés ; domaines d'agence pour P-\* et C-\* seulement | Une session et une PWA pour les membres | ADR-14 |
| Droits | `private.is_member()` et `private.has_perm()` lisent `membership` ; rien dans le JWT | Plusieurs agences par utilisateur ; désactivation immédiate | ADR-05 |
| Accès anonyme | Schéma `public_api` de fonctions `SECURITY DEFINER` ; écritures par Server Action + Turnstile | Aucune donnée privée par la clé publique | ADR-03 |
| Pages publiques | Rendu serveur, filtres dans l'URL, cache par hôte avec `'use cache'` | Rapidité en 3G, partage, référencement | ADR-02, ADR-07, ADR-18 |
| Interface | MUI v9 + thème DIA ; marque d'agence par `BrandThemeProvider` | Un seul système de style | ADR-06 |
| Photos | Réduites dans le navigateur, envoi direct dans Storage par URL signée | Pas de limite de corps côté serveur ; envoi léger | ADR-11 |
| Travaux planifiés | pg\_cron : SQL pur dans la base, appels HTTP vers `/api/jobs/*` | Un seul environnement d'exécution | ADR-09 |
| Notifications | Table `notification` + adaptateurs par canal, vidée chaque minute | Un échec d'envoi ne bloque jamais l'action | ADR-10 |
| Paiement (v1) | Un webhook par agence, transaction relue par l'API, réconciliation toutes les 15 min | Aucun paiement perdu ni compté deux fois | ADR-08, ADR-15, ADR-16 |
| Ordre de construction (MVP) | Schéma, types générés et seed d'abord ; écrans sur des fonctions d'accès fictives ; branchement réel ensuite | Données fictives de la forme exacte des vraies | ADR-21 |

## 5. Vue des blocs

Le navigateur ne parle qu'à l'application Next.js ; Supabase applique RLS en dernier rempart. Le code est découpé en modules sous `src/modules/` : 4 au MVP, 9 en v3.

| Module | Responsabilité | Tables possédées | Version |
| --- | --- | --- | --- |
| `platform` | Identité, membres, invitations, rôles et permissions, agences, domaines, réglages, textes légaux, journal | `agency`, `agency_domain`, `agency_settings`, `agency_legal_text`, `profile`, `role`, `permission`, `role_permission`, `membership`, `invitation`, `audit_log`, `rate_limit` | MVP |
| `catalog` | Biens, médias, localisation, types, caractéristiques, villes et quartiers, fraîcheur, statistiques | `property`, `property_private_location`, `property_feature`, `property_media`, `property_type`, `feature`, `property_type_feature`, `city`, `neighborhood`, `property_daily_stats` | MVP |
| `crm` | Contacts, demandes, visites (simples au MVP, complètes en v1), comptes rendus | `contact`, `contact_event`, `inquiry`, `visit` ; v1 : `visit_history`, `visit_report` | MVP |
| `notifications` | File, adaptateurs, centre in-app | `notification` ; v2 : `notification_preference`, `message_template`, `push_subscription` | MVP |
| `booking` | Créneaux, capacité, absences, réservation visiteur, compte visiteur | `visit_slot_rule`, `slot_exception`, `member_absence` | v1 |
| `payments` | FedaPay, webhook, réconciliation, remboursements | `agency_payment_config`, `payment`, `payment_webhook_event` | v1 |
| `owners` | Propriétaires, invitations par téléphone, statistiques propriétaire | `property_owner` | v2 |
| `console` | Super-admin, réglages de la plateforme | `platform_admin`, `platform_setting` | v2 |
| `recommendation` | Score, personnalisation, suivi par session | `event` | v3 |

Règles de frontière :

- Chaque module expose ses fonctions par `index.ts`. Importer un fichier interne d'un autre module est interdit ; `eslint-plugin-boundaries` le vérifie (ADR-13).
- Un module n'écrit que dans ses tables. Une écriture SQL qui traverse deux modules passe par une fonction du module cible (ex. `public_api.submit_inquiry` crée le contact et met la notification en file).
- Chaque module lit ses données par `data/index.ts`, qui choisit `data/mock.ts` ou `data/supabase.ts` selon `DIA_DATA_SOURCE` (ADR-21).
- La lecture publique passe par `src/server/public/` ; seul `src/server/admin/` importe le client à clé secrète.
- Un module de version ultérieure n'est créé qu'avec sa version : aucun dossier vide au MVP.

## 6. Vue d'exécution

Trois flux portent l'essentiel des risques : la demande de visite sans compte (MVP), sa conversion en visite (MVP) et la réservation payée (v1). Les règles métier qu'ils appliquent sont citées par leur ID du référentiel.

### 6.1 Demande de visite sans compte (MVP)

1. Le visiteur ouvre P-03 sur le domaine de l'agence. `proxy.ts` réécrit l'hôte vers `app/sites/[site]` ; le layout résout l'agence par `getAgencyByHost(host)` en cache.
2. L'agence est en mode `on_request` et le bien n'est pas `reserved` : la fiche affiche « Demander une visite » (PUB-13), qui mène à P-10.
3. Le visiteur saisit nom, WhatsApp, jour (aujourd'hui à J+30), moment, message facultatif et consentement. Le widget Turnstile produit un jeton ; zod valide dans le navigateur.
4. La Server Action vérifie le jeton Turnstile, revalide avec le même schéma zod, normalise le numéro en E.164 et hache l'IP avec `IP_HASH_SALT`.
5. Elle appelle `public_api.submit_inquiry` avec le rôle serveur. Dans une seule transaction, la fonction :
   1. vérifie `rate_limit` (5 envois par numéro et 20 par IP, par heure) ;
   2. crée ou retrouve le `contact` par `(agency_id, phone_e164)` (H.5), avec `consent_at` et `consent_source = web_form` ;
   3. crée l'`inquiry` (`kind = visit_request`, `status = new`, `submitted_name`) ; un trigger incrémente `property_daily_stats.inquiries` ;
   4. met en file les notifications I-3 par `private.notify(...)`.
6. La Server Action redirige vers P-11, qui annonce `response_delay_hours`.
7. Dans la minute, pg\_cron appelle `/api/jobs/notifications`, qui envoie l'e-mail par `EmailSender`. La notification in-app apparaît dans B-09.

Limite dépassée ou jeton absent : rien n'est créé et le message H.10 s'affiche. Aucun SMS au MVP.

### 6.2 Conversion en visite (MVP)

1. Un membre avec `inquiry.read` ouvre B-21 depuis B-20, B-09 ou l'e-mail. Il peut répondre par le lien WhatsApp prérempli (I-4).
2. « Convertir en visite » ouvre B-26, prérempli avec le bien, le contact, le jour et le moment souhaités. Il faut `visit.create` et `visit.assign`.
3. Le membre choisit la date, l'heure et un agent parmi les membres actifs avec `visit.be_assigned`.
4. La Server Action revérifie les permissions, puis, dans une transaction du module `crm` :
   1. crée la `visit` (`status = assigned`, `booked_by = member`, `inquiry_id`, `ends_at = starts_at + visit_duration_min`) ; la contrainte d'exclusion GiST refuse un chevauchement pour le même agent ;
   2. passe l'`inquiry` à `converted` avec `visit_id`, `handled_at` et `handled_by_user_id` (F.2) ;
   3. passe le contact à `visit_scheduled` et écrit un `contact_event` `stage_change` (F.5).
5. L'agent reçoit I-5 (e-mail + in-app). B-25 propose le lien WhatsApp de confirmation vers le contact (I-5b).
6. Après `starts_at`, B-67 passe la visite `done` ou `no_show` ; `done` fait passer le contact `visited`. B-29 l'annule avec un `cancel_reason` et déclenche I-6.

### 6.3 Réservation payée (v1)

1. L'agence est en mode `slots`, ce qui exige une `agency_payment_config` active. Sur P-03, « Programmer une visite » ouvre P-12 ; les créneaux viennent de `public_api.get_available_slots` (H.1).
2. Le visiteur se connecte sur C-01 (Turnstile). Supabase Auth appelle le Send SMS Hook vers `POST /api/auth/send-sms`. La route vérifie la signature Standard Webhooks (`SEND_SMS_HOOK_SECRET`), l'indicatif (`SMS_ALLOWED_COUNTRY_CODES`) et le plafond mensuel, puis envoie par `SmsSender` avec un délai de 3 s (ADR-17).
3. P-13 affiche les frais et la politique d'annulation. À la confirmation, la Server Action appelle `public_api.book_visit` (rôle `authenticated`). Sous verrou consultatif par agence, la fonction vérifie H.1, crée la visite `pending_payment` (`hold_expires_at = now() + 30 min`, valeurs H.2 figées) et le `payment` `pending` (ADR-16). Frais à 0 : la visite passe directement `confirmed`.
4. Le serveur crée la transaction FedaPay avec la clé de l'agence, lue par `private.get_fedapay_secret()` (ADR-15). Le visiteur paie chez FedaPay, puis revient sur P-14.
5. FedaPay appelle `POST /api/webhooks/fedapay/[agencyId]`. La route lit le corps brut et vérifie `X-FEDAPAY-SIGNATURE` avec le secret de cette agence et de ce mode. Elle enregistre `payment_webhook_event` (`provider_event_id` unique) : un doublon s'arrête là.
6. La route relit la transaction par l'API FedaPay (montant, référence). `transaction.approved` : `payment` → `paid`, visite → `confirmed` ; une visite déjà `expired` suit VIS-13. Refus ou abandon : `payment` → `failed`, visite → `expired`.
7. Les notifications I-13 (SMS au visiteur avec le lien C-03) et I-13b (membres avec `visit.assign`) partent par la file.
8. Filets : un job SQL chaque minute expire les visites dont `hold_expires_at` est passé ; `/api/jobs/reconcile-payments` relit les paiements `pending` toutes les 15 min ; I-20 alerte si aucun webhook n'arrive 15 min après une transaction.

Le retour du navigateur ne change jamais un statut (VIS-05).

## 7. Déploiement

Quatre environnements, tous sur Vercel Pro sauf le local ; la production n'existe qu'à la sortie du MVP.

| Environnement | Front | Données | Hôtes | Migrations | Version |
| --- | --- | --- | --- | --- | --- |
| Local | `next dev` | Supabase CLI local + `seed.sql` | `app.localhost:3000`, `<agence>.localhost:3000` | `supabase db reset` | MVP |
| Preview | Vercel Pro (previews) | Base de démo | URL de preview ; agence choisie par `?host=`, paramètre refusé en production | — | MVP |
| Démo | Vercel Pro, projet `dia-demo` | Supabase gratuit, puis Pro dès qu'une donnée réelle est saisie ; `scripts/seed-demo.ts` | `app.demo.<domaine-dia>`, `*.demo.<domaine-dia>` | CI à chaque fusion sur `main` | MVP |
| Production | Vercel Pro, projet `dia-prod` | Supabase Pro | `app.<domaine-dia>`, `*.<domaine-dia>`, domaines des agences | CI sur une étiquette `vX.Y.Z` | Sortie du MVP |

### 7.1 Hébergement et coût

Vercel Pro (20 $/mois) dès que la démo est montrée à une agence, car l'offre Hobby interdit l'usage commercial. Supabase Pro (25 $/mois) dès le pilote. Hostinger reste de côté jusqu'après le pilote (ADR-12).

### 7.2 Domaines

- Domaine applicatif unique `app.<domaine-dia>` (`NEXT_PUBLIC_APP_HOST`) : connexion, back-office, espace agent, console et espace propriétaire (ADR-14). Cookies de session sans attribut `Domain`.
- Sites d'agences : un sous-domaine `<agence>.<domaine-dia>` ou un domaine propre, dans `agency_domain`. Un seul domaine est principal (`is_primary`) ; les autres redirigent en 301 vers lui.
- Le domaine joker `*.<domaine-dia>` est déclaré une fois dans le projet Vercel. Un domaine propre est ajouté à la main au MVP (script + `runbooks/domaine.md`), puis par l'API Vercel en v2 (BO-22).
- Hôte inconnu : E-01 de la plateforme (404). Le nom `<domaine-dia>` reste à choisir (L-2).

### 7.3 Résolution de l'agence : `proxy.ts` et cache

1. `src/proxy.ts` (Next.js 16) lit l'hôte. Un hôte différent de `NEXT_PUBLIC_APP_HOST` est réécrit vers `app/sites/[site]/…`, sans requête en base.
2. Le layout de `sites/[site]` appelle `getAgencyByHost(host)`, déclarée avec `'use cache'`, `cacheTag('host:' + host)` et `cacheLife('hours')`. Elle lit `public_api.get_agency_by_host`.
3. `revalidateTag` purge le cache à la publication ou à la modification d'un bien, et au changement de marque ou de domaine. Un changement fait dans B-53 ou B-55 est visible sur le site en 1 min au plus.

### 7.4 Migrations et sauvegardes

- Toute modification de schéma passe par une migration de `supabase/migrations/`, appliquée en local, puis en démo, puis en production par la CI. Aucune modification manuelle en production.
- La configuration Auth (SMTP, hooks, URL de redirection) est versionnée dans `supabase/config.toml`.
- Les URL et le secret des jobs pg\_cron sont lus dans Vault, donc propres à chaque environnement.
- Sauvegardes (ADR-19, TRA-09) : quotidiennes par Supabase Pro ; chaque semaine, un `supabase db dump` et une copie du bucket des médias hors Supabase par `/api/jobs/backup-media`, car les sauvegardes Supabase ne couvrent pas Storage.
- Objectifs : 24 h de perte au plus, rétablissement en 4 h. La restauration est testée dans un projet neuf avant le pilote (`runbooks/restauration.md`).

### 7.5 Variables d'environnement (`.env.example`)

| Variable | Rôle | Version |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet | MVP |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publiable (`sb_publishable_…`) | MVP |
| `SUPABASE_SECRET_KEY` | Clé secrète (ex-`service_role`), seulement dans `src/server/admin` | MVP |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Domaine DIA (L-2) | MVP |
| `NEXT_PUBLIC_APP_HOST` | `app.<domaine-dia>` | MVP |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Anti-spam | MVP |
| `EMAIL_PROVIDER` (`brevo` \| `resend`), `EMAIL_API_KEY`, `EMAIL_FROM` | Envoi par API | MVP |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Lues par `config.toml` (SMTP de Supabase Auth) | MVP |
| `JOBS_SECRET` | Bearer de `/api/jobs/*` (aussi dans Vault) | MVP |
| `IP_HASH_SALT` | Sel du hachage des IP (`rate_limit`, `track`) | MVP |
| `DIA_DATA_SOURCE` (`mock` \| `supabase`) | Implémentation des fonctions d'accès (ADR-21) | MVP |
| `MAINTENANCE_MODE` (`0` \| `1`) | Affiche E-04 | MVP |
| `SENTRY_DSN`, `ALERT_EMAIL` | Erreurs et alertes | Sortie du MVP |
| `SMS_PROVIDER`, `SMS_API_KEY`, `SMS_SENDER_ID`, `SEND_SMS_HOOK_SECRET`, `SMS_ALLOWED_COUNTRY_CODES` (`+228`), `SMS_MONTHLY_CAP` | SMS (ADR-17) | v1 |
| `FEDAPAY_API_BASE_SANDBOX`, `FEDAPAY_API_BASE_LIVE` | Points d'API (clés par agence dans Vault) | v1 |
| `NEXT_PUBLIC_MAP_TILES_URL`, `NEXT_PUBLIC_MAP_ATTRIBUTION` | Tuiles de la carte (L-8) | v1 |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Notification web | v2 |
| `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Domaines par API | v2 |

## 8. Concepts transverses

La sécurité vit dans la base ; le serveur revérifie les actions sensibles ; l'interface masque ce qui est interdit mais ne protège rien.

### 8.1 Multi-agence et permissions

- Toute table métier porte `agency_id NOT NULL` et active RLS. Aucun `agency_id` ni aucune permission dans le JWT (ADR-05).
- Les politiques appellent trois fonctions du schéma `private` : `is_member(agency_id)` (membre actif), `has_perm(agency_id, perm)` (renvoie `'all'`, `'own'` ou `NULL`) et `my_member_id(agency_id)`. Elles lisent `membership` (`is_active`) et `role_permission`, avec l'index `(user_id, agency_id)`.
- Un utilisateur peut être membre de plusieurs agences ; il choisit l'agence dans B-68 et elle figure dans l'URL `/[agence]/…`. Un membre désactivé est refusé à sa requête suivante (ACC-04).
- La portée `own` suit la définition G.3 du référentiel. Le serveur revérifie publication, archivage, changement de rôle, désactivation, anonymisation et remboursement ; un appel interdit renvoie E-02 (403).
- Les rôles et la matrice permissions × rôles sont créés par migration (`seed/roles-permissions.csv`), pas par l'application.

### 8.2 Accès anonyme : `public_api` et anti-spam

- Aucun `GRANT` à `anon` sur une table. Aucune vue dans `public` sans `security_invoker = true`.
- L'anonyme passe par le schéma `public_api` : fonctions `SECURITY DEFINER`, `search_path = ''`, qui ne renvoient que les colonnes publiques de biens visibles d'une agence `active` (liste en section 9).
- `submit_inquiry` et `track` ne sont exécutables que par le rôle serveur, appelées par des Server Actions. `submit_inquiry` passe après la vérification Turnstile.
- Limites : 5 envois par numéro et 20 par IP, par heure, dans `rate_limit` (clés hachées SHA-256 avec `IP_HASH_SALT`, purge chaque jour à 03:00 des lignes de plus de 24 h). `track` compte au plus 1 vue par IP, par bien et par heure.
- Côté Next, la lecture publique passe par `src/server/public/*`, typé sur les types de `public_api`. Le paquet `server-only` interdit l'import de ce code côté client.

### 8.3 Adresse exacte séparée

- `property` ne porte que la localisation publique : ville, quartier, `landmark_text`. L'adresse, les notes d'accès et le GPS exact (v1) vivent dans `property_private_location`.
- Lecture et écriture : `has_perm(agency_id, 'property.exact_address')`, portée `own` pour l'Agent. Cette table n'apparaît jamais dans `public_api` (TRA-03).
- v1 : `public_lat`, `public_lng` et `public_radius_m` (300 m) sont calculés une seule fois à l'enregistrement du point exact, avec un décalage de 100 à 250 m (PUB-12).

### 8.4 Authentification

| Population | Méthode | Version |
| --- | --- | --- |
| Membres | E-mail + mot de passe sur `app.<domaine-dia>` ; invitation de 7 j (`invitation.token_hash`, acceptation par une route serveur) ; réinitialisation de 1 h ; messages d'échec identiques que l'e-mail existe ou non | MVP |
| Visiteurs | Numéro + code SMS (Supabase Auth phone), Turnstile sur C-01 | v1 |
| Propriétaires | Numéro + code SMS sur invitation, Turnstile sur O-01 | v2 |

Le code SMS part par le Send SMS Hook de Supabase, configuré en HTTP vers `POST /api/auth/send-sms`. La route vérifie la signature Standard Webhooks, la liste blanche d'indicatifs et le plafond mensuel (alerte I-23 à 80 %), puis appelle `SmsSender` avec un délai de 3 s (ADR-17). Pas de connexion Google.

### 8.5 E-mail transactionnel

Un seul fournisseur (Brevo ou Resend, L-1) sert deux chemins dès la fondation : le SMTP personnalisé de Supabase Auth (invitation, réinitialisation) et l'API derrière `EmailSender` (notifications). Le domaine d'envoi est vérifié (SPF, DKIM) ; les modèles sont en français (ADR-20).

### 8.6 Notifications

- Un événement métier écrit une ligne `notification` par `private.notify(...)`, dans la même transaction que l'action.
- pg\_cron appelle chaque minute `/api/jobs/notifications`, qui réserve les lignes `queued` (`FOR UPDATE SKIP LOCKED`) et envoie par l'adaptateur du canal : `EmailSender` (MVP), `SmsSender` (v1), `WebPushSender` (v2). 5 essais au plus, délai croissant, erreur dans `last_error` (ADR-10).
- In-app : B-09 lit les lignes du membre (`recipient_user_id = auth.uid()`) et met à jour `read_at`.
- Les destinataires sont désignés par permission, jamais par nom de rôle (matrice I du référentiel). Un visiteur n'a ni e-mail ni in-app.
- Les liens WhatsApp (`https://wa.me/<E.164 sans +>?text=…`) sont construits dans l'écran et envoyés par le membre lui-même.

### 8.7 Photos

1. Le navigateur réduit chaque fichier (JPEG, PNG ou WebP, 10 Mo au plus) en variantes `list` (480 px, WebP 0,8), `detail` (1280 px, WebP 0,8) et, pour la couverture, `og` (1200×630 JPEG 0,8). Repli JPEG si le WebP n'est pas encodé ; l'original n'est pas gardé (H.4).
2. Une Server Action vérifie `property.update`, puis émet une URL signée par `createSignedUploadUrl`.
3. Le navigateur envoie directement dans le bucket public `property-media`, chemin `{agency_id}/{property_id}/{uuid}-{list|detail|og}.{webp|jpg}` ; la politique Storage revérifie la permission sur le premier segment.
4. La Server Action enregistre `property_media` (`variants`, dimensions, `position`, `is_cover`).

`next/image` est en `unoptimized` ; `sharp` n'est pas installé (ADR-11). Les fichiers sont supprimés 30 jours après l'archivage du bien (tâche quotidienne à 03:30, 8.8) et copiés chaque semaine hors Supabase (7.4).

### 8.8 Travaux planifiés

Tous sont déclenchés par pg\_cron, horaires en UTC. Les jobs HTTP passent par `net.http_post` vers une route `/api/jobs/*` protégée par `JOBS_SECRET` ; ces routes sont idempotentes (ADR-09).

| Job | Type | Fréquence | Version |
| --- | --- | --- | --- |
| Fraîcheur : notifications J+30 et J+45 (H.3) | SQL | Chaque jour à 06:00 UTC | MVP |
| Envoi des notifications | HTTP `/api/jobs/notifications` | Chaque minute | MVP |
| Purge de `rate_limit` | SQL | Chaque jour à 03:00 (lignes de plus de 24 h) | MVP |
| Suppression des fichiers 30 jours après l'archivage du bien | HTTP /api/jobs/\* (API Storage) | Chaque jour à 03:30 | MVP |
| Copie des médias hors Supabase | HTTP `/api/jobs/backup-media` | Chaque semaine | Sortie du MVP |
| Expiration des visites `pending_payment` | SQL | Chaque minute | v1 |
| Réconciliation FedaPay + alerte I-20 | HTTP `/api/jobs/reconcile-payments` | Toutes les 15 min | v1 |
| Rappels de la veille (I-15) | HTTP `/api/jobs/reminders` | Chaque jour à 18:00 (Lomé = UTC) | v1 |
| Alerte I-22 : compte rendu manquant à J+1 après done | SQL, puis file des notifications | Toutes les 15 min | v1 |

### 8.9 Formats

| Sujet | Règle (H.10) |
| --- | --- |
| Fuseau | `timestamptz` UTC en base ; affichage `Africa/Lome` (`agency_settings.timezone`) |
| Monnaie | `integer` FCFA (`XOF`) ; affichage « 150 000 FCFA » par `Intl.NumberFormat('fr-FR')` |
| Téléphones | E.164 en base (libphonenumber-js, pays TG par défaut) ; affichage « +228 90 00 00 00 » |
| Dates | « 05/12/2026 », « vendredi 5 décembre 2026 », « 14 h 30 » ; dayjs locale `fr` |
| Référence et URL d'un bien | `IMM-0042` ; `/biens/{reference}/{slug}`, ancien slug → 301 |
| Textes de l'interface | `src/i18n/fr.ts` |

### 8.10 Interface et marque

MUI v9, thème `cssVariables: true` construit depuis `design/tokens.json`. Le layout de `sites/[site]` passe les deux couleurs et le logo de l'agence à `BrandThemeProvider` ; une couleur de contraste inférieur à 4,5:1 est refusée dans B-53 (ADR-06). Les icônes DIA sont des SVG de `design/icons/`.

Les composants DIA forment une liste fermée de 68, exportée de l'artefact « DIA — Design System » (référentiel J.8, liste complète dans le plan, E5). Au MVP, seuls ceux qu'utilisent les écrans MVP sont construits.

Largeur cible (H.10) : site public, compte visiteur et espace agent conçus d'abord pour 360 px ; back-office, console et espace propriétaire conçus pour ordinateur à partir de 1280 px, utilisables jusqu'à 360 px avec une navigation basse.

### 8.11 Tests

| Niveau | Outil | Ce qu'il prouve |
| --- | --- | --- |
| Base | pgTAP (`supabase test db`) | Toute table de `public` a une politique ; un membre de A lit 0 ligne de B ; `public_api` ne renvoie que des colonnes publiques ; v1 : pas de double réservation sous `book_visit` |
| Unitaires | Vitest, Testing Library | Schémas zod, formats H.10, tri H.7, composants DIA |
| Bout en bout | Playwright | Demande de visite P-10 → B-20 ; adresse de démo absente du HTML de P-03 ; 360 px sans défilement horizontal |
| Performance | Lighthouse en CI | Budget TRA-04 sur P-03 ; un échec bloque le déploiement |
| Paiement (v1) | Bac à sable FedaPay | Webhook, doublons, réconciliation (VIS-07) |

### 8.12 Observabilité

- Journal d'audit : `private.audit(...)`, appelée par les triggers et le serveur, écrit `audit_log` en insertion seule (BO-13). Lecture dans B-63 en v1.
- Erreurs : Sentry (`SENTRY_DSN`) à la sortie du MVP ; alertes par e-mail à `ALERT_EMAIL`.
- Envois : `notification.status`, `attempts` et `last_error` ; alertes I-20 (webhook absent) et I-23 (plafond SMS) en v1.
- Le reste : journaux Vercel et Supabase.
- Pages système : E-01 (404), E-02 (403), E-03 (500), E-04 (503, `MAINTENANCE_MODE=1`), E-05 (lien expiré).

## 9. Modèle de données

Le schéma compte 27 tables au MVP, 35 en v1, 41 en v2 et 42 en v3. Les tableaux suivent la section E du référentiel ; les machines à états (F) et les règles chiffrées (H) restent dans le référentiel et le PRD.

Règles communes :

- `id uuid` PK (`gen_random_uuid()`) ; `created_at` et `updated_at timestamptz` partout.
- Toute table métier a `agency_id uuid NOT NULL` (sauf mention) et RLS activée.
- Montants en `integer` FCFA, `>= 0`. Numéros en `text` E.164 (CHECK `^\+[1-9][0-9]{7,14}$`). Dates en `timestamptz` UTC.
- Aucun `GRANT` à `anon` sur une table ; pas de vue dans `public` sans `security_invoker = true`.
- Notation : R = lecture, W = écriture ; `perm(x)` = `private.has_perm(agency_id, 'x')` ; `own` selon G.3.

### 9.1 Plateforme et identité

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `agency` (sans `agency_id`) | `name`, `slug`, `ref_prefix char(3)`, `next_property_number int` (1), `status agency_status` (`active`), `logo_path`, `primary_color`, `secondary_color`, `phone_e164`, `whatsapp_e164`, `email`, `address_text`, `opening_hours`, `city_id` | `slug` et `ref_prefix` UNIQUE ; `ref_prefix` `^[A-Z]{3}$` ; couleurs `^#[0-9A-F]{6}$` | MVP | R : `is_member(id)`. W : `perm(settings.manage)` sauf `status`, `slug`, `ref_prefix` (script, puis console v2). Public : `get_agency_by_host` |
| `agency_domain` | `hostname`, `kind domain_kind`, `is_primary bool`, `verified_at` ; `status domain_status` (v2) | `hostname` UNIQUE en minuscules ; un seul `is_primary` par agence (index unique partiel) | MVP | R : `is_member`. W : script (MVP), console et API (v2) |
| `agency_settings` (PK `agency_id`) | `timezone` (`Africa/Lome`), `visit_booking_mode` (`on_request`), `default_visit_fee int` (0), `min_photos int` (3), `max_featured int` (6), `response_delay_hours int` (24), `visit_duration_min int` (60) ; v1 : `cancel_deadline_hours` (24), `late_policy` (`keep`), `min_notice_hours` (2), `booking_horizon_days` (14) | CHECK `min_photos` 1–10, `max_featured` 0–20, `visit_duration_min` 15–240, `cancel_deadline_hours` 0–168 ; `slots` refusé sans `agency_payment_config` active ni v1 livrée (CHECK applicatif + trigger) | MVP (colonnes v1 en v1) | R : `is_member`. W : `perm(settings.manage)` |
| `agency_legal_text` | `kind legal_text_kind`, `body` (≤ 20 000), `published_at` | UNIQUE (`agency_id`, `kind`) | MVP | R : public via `get_legal_text`. W : `perm(settings.manage)` |
| `profile` (PK `user_id`, sans `agency_id`) | `full_name`, `phone_e164`, `email` | — | MVP | R/W : `user_id = auth.uid()` ; nom lisible par les membres d'une agence commune |
| `role` | `agency_id NULL` (NULL = système), `key` (`manager`, `secretary`, `agent`), `name`, `is_system` ; `copied_from_role_id` (v2) | UNIQUE (`agency_id`, `name`) ; rôle système non modifiable (trigger) | MVP | R : rôles système pour tout authentifié, rôles d'agence si `is_member`. W : `perm(role.manage)` (v2) |
| `permission` (sans `agency_id`) | `key` PK, `supports_own`, `version` | seed | MVP | R : authentifiés |
| `role_permission` | `role_id`, `permission_key`, `scope permission_scope` | PK (`role_id`, `permission_key`) ; `own` seulement si `supports_own` | MVP | R : comme `role`. W : `perm(role.manage)` (v2) |
| `membership` | `user_id`, `role_id`, `is_active`, `deactivated_at`, `deactivated_by_user_id` | UNIQUE (`agency_id`, `user_id`) ; index (`user_id`, `agency_id`) | MVP | R : `is_member`. W : `perm(team.manage)` ; ni le dernier `manager` actif, ni soi-même ne se désactivent |
| `invitation` | `kind invitation_kind`, `email`, `role_id`, `token_hash`, `invited_by_user_id`, `expires_at` (+7 j), `accepted_at`, `revoked_at` ; v2 : `phone_e164`, `owner_id` | `token_hash` UNIQUE ; `member` ⇒ `email` + `role_id` ; `owner` ⇒ `phone_e164` + `owner_id` | MVP | R/W : `perm(team.manage)` ; `perm(owner.manage)` (v2). Acceptation par route serveur |
| `audit_log` (`agency_id` NULL pour la plateforme) | `actor_user_id`, `action`, `target_table`, `target_id`, `before jsonb`, `after jsonb` | insertion seule | MVP (écriture), v1 (lecture) | W : `private.audit(...)`. R : `perm(audit.read)` |
| `rate_limit` (sans `agency_id`) | `key` (hachée SHA-256 + sel), `window_start`, `count` | PK (`key`, `window_start`) ; purge chaque jour à 03:00 (lignes de plus de 24 h) | MVP | Aucune politique ; écrite par `public_api` seulement |
| `member_absence` | `membership_id`, `starts_at`, `ends_at`, `reason` | `ends_at > starts_at` | v1 | R : `perm(visit.assign)` ou soi. W : `perm(absence.manage)` (`own` = soi) |
| `platform_admin` | `user_id` PK | — | v2 | R : soi ; aucune écriture par l'API |
| `platform_setting` | `key` PK, `value jsonb` | — | v2 | R/W : `is_platform_admin()` |

### 9.2 Référentiels

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `city` (sans `agency_id`) | `name`, `slug`, `country char(2)` (`TG`) | UNIQUE (`country`, `slug`) | MVP | R : public. W : migrations |
| `neighborhood` | `city_id`, `name`, `slug`, `base_key NULL`, `is_active` | UNIQUE (`agency_id`, `city_id`, `slug`) ; pas de DELETE si un bien l'utilise | MVP | R : public (actifs). W : `perm(catalog.manage)` |
| `property_type` | `name`, `icon`, `position`, `base_key`, `is_active` | UNIQUE (`agency_id`, `name`) | MVP | idem |
| `feature` | `name`, `icon`, `value_type feature_value_type`, `unit`, `category feature_category`, `is_filterable`, `position`, `base_key`, `is_active` | UNIQUE (`agency_id`, `name`) | MVP | idem |
| `property_type_feature` | `property_type_id`, `feature_id`, `position`, `is_required` | PK (`property_type_id`, `feature_id`) | MVP | idem |

### 9.3 Biens

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `property` | `reference`, `slug`, `property_type_id`, `transaction transaction_type`, `title` (≤ 120), `description` (≤ 5 000), `price int NULL`, `period price_period`, `price_monthly_equiv` (générée), `advance_months`, `deposit_months`, `commission_kind`, `commission_value numeric(10,2)`, `commission_note`, `visit_fee int NULL`, `status property_status` (`draft`), `city_id`, `neighborhood_id`, `landmark_text` (≤ 120), `agent_id NULL` → `membership`, `featured_until date`, `published_at`, `availability_confirmed_at`, `freshness_notified_at`, `hidden_notified_at`, `created_by_user_id`, `archived_at` ; v1 : `public_lat`, `public_lng`, `public_radius_m` (300) ; v2 : `owner_id` ; v3 : `review_note` | UNIQUE (`agency_id`, `reference`) ; `sale` ⇒ `period = once`, avance et caution NULL ; `rent` ⇒ `period` ∈ {`month`, `year`} ; publication selon F.1 | MVP | R : `perm(property.read)`. W : `perm(property.create/update)` ; statuts par actions serveur (`property.publish`, `property.archive`). Public : `public_api`. v2 : propriétaire via `is_owner_of` |
| `property_private_location` (PK `property_id`) | `agency_id`, `address_text`, `access_notes` ; v1 : `exact_lat`, `exact_lng` | — | MVP | R/W : `perm(property.exact_address)` (`own`). v2 : propriétaire en lecture. Jamais dans `public_api` |
| `property_feature` | `property_id`, `feature_id`, `value_bool`, `value_number`, `value_text` | PK (`property_id`, `feature_id`) ; une valeur conforme à `feature.value_type` | MVP | comme `property` |
| `property_media` | `property_id`, `storage_path`, `variants jsonb`, `width`, `height`, `position`, `is_cover` | une couverture par bien (index unique partiel) ; 30 au plus (trigger) | MVP | R : `perm(property.read)` ; public via `public_api`. W : `perm(property.update)` |
| `property_daily_stats` | `property_id`, `day date`, `views`, `inquiries`, `whatsapp_clicks` | PK (`property_id`, `day`) | MVP | W : `public_api.track` + trigger sur `inquiry`. R : `perm(property.read)` ; v2 : `owner_property_stats` |
| `property_owner` | `user_id NULL`, `full_name`, `phone_e164`, `notes` | UNIQUE (`agency_id`, `phone_e164`) | v2 | R/W : `perm(owner.manage)` ; soi en lecture |
| `event` | `property_id`, `type`, `session_id`, `created_at` | — | v3 | W : `public_api` après consentement |

Storage : bucket public `property-media` (chemin `{agency_id}/{property_id}/{uuid}-{variante}.{webp|jpg}`, insertion si `perm(property.update)` sur le premier segment) ; bucket public `agency-assets` (`{agency_id}/logo-{uuid}.{webp|png}`, réservé à `settings.manage`).

### 9.4 Contacts et demandes

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `contact` | `full_name`, `phone_e164 NULL` (NULL après anonymisation), `email`, `consent_at`, `consent_source`, `stage contact_stage` (`new`), `deleted_at` ; v1 : `user_id` ; v2 : `assigned_member_id`, `next_follow_up_at` | UNIQUE (`agency_id`, `phone_e164`) WHERE `deleted_at IS NULL` | MVP | R : `perm(contact.read)` (`own`). W : `perm(contact.create/update)` ; anonymisation : `perm(contact.delete)`. v1 : visiteur R si `user_id = auth.uid()` |
| `contact_event` | `contact_id`, `type contact_event_type`, `data jsonb`, `author_user_id` | insertion seule | MVP | R : comme `contact`. W : `perm(contact.update)` (notes) ; triggers |
| `inquiry` | `contact_id`, `property_id NOT NULL`, `kind inquiry_kind`, `submitted_name`, `message` (≤ 1 000), `preferred_date`, `preferred_period day_period`, `source inquiry_source`, `status inquiry_status` (`new`), `handled_at`, `handled_by_user_id`, `refusal_reason`, `visit_id NULL` | `visit_request` ⇒ `preferred_date` ; `refused` ⇒ `refusal_reason` ; `converted` ⇒ `visit_id` | MVP | R : `perm(inquiry.read)` (`own`). W : `perm(inquiry.process)`. Création anonyme : `submit_inquiry` seulement |

### 9.5 Visites

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `visit` | `property_id`, `contact_id`, `inquiry_id NULL`, `starts_at`, `ends_at`, `status visit_status`, `agent_id NULL` → `membership`, `booked_by`, `cancelled_at`, `cancelled_by`, `cancel_reason`, `cancel_note`, `created_by_user_id` ; v1 : `fee_amount`, `cancel_deadline_hours`, `late_policy`, `hold_expires_at`, `reschedule_count` (≤ 1), `manage_token_hash`, `manage_token_expires_at`, `reminder_sent_at` | `assigned` ⇒ `agent_id` ; `cancelled` ⇒ `cancel_reason` ; exclusion GiST par `agent_id` sur les visites actives ; v1 : exclusion GiST par `property_id`, `manage_token_hash` UNIQUE | MVP | R : `perm(visit.read)` (`own` : `agent_id` = moi). W : actions serveur (`visit.create`, `visit.assign`, `visit.cancel`, `visit.update_status`). v1 : visiteur R via `contact.user_id` ; `book_visit` et fonctions à jeton |
| `visit_history` | `visit_id`, `from_status`, `to_status`, `old_starts_at`, `new_starts_at`, `actor_user_id`, `reason` | insertion seule | v1 | R : comme `visit` |
| `visit_slot_rule` | `weekday` (0 = lundi), `opens_at time`, `closes_at time` | `closes_at > opens_at` | v1 | R : `is_member` ; public via `get_available_slots`. W : `perm(settings.manage)` |
| `slot_exception` | `date`, `is_closed`, `opens_at`, `closes_at` | UNIQUE (`agency_id`, `date`) | v1 | idem |
| `visit_report` | `visit_id`, `interest`, `objections report_objection[]`, `objection_other`, `next_step`, `note` (≤ 1 000), `author_member_id` | UNIQUE (`visit_id`) ; seulement si `done` | v1 | R : `perm(visit.read)`. W : `perm(visit.report)` (`own`) |

Visites « actives » : `pending_payment` (avec `hold_expires_at > now()`), `confirmed`, `assigned`, `to_reassign`.

### 9.6 Paiements (v1)

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `agency_payment_config` (PK `agency_id`) | `provider` (`fedapay`), `mode payment_mode`, `public_key`, `secret_key_last4`, `webhook_secret_set`, `enabled_at`, `last_webhook_at` | secrets dans Vault : `fedapay:<agency_id>:<secret_key\|webhook_secret>:<mode>` | v1 | R : `perm(settings.manage)`, sans secret. W : action serveur, secrets en écriture seule |
| `payment` | `visit_id`, `provider`, `provider_txn_id`, `amount`, `currency` (`XOF`), `status payment_status`, `paid_at`, `refund_due_at`, `refunded_at`, `refunded_by_user_id`, `refund_reference`, `refund_note`, `last_checked_at` | `provider_txn_id` UNIQUE ; 1 `paid` au plus par visite ; `refunded` ⇒ `refund_reference` | v1 | R : `perm(payment.read)` ; visiteur via sa visite. W : webhook et jobs ; `perm(payment.mark_refunded)` |
| `payment_webhook_event` | `provider_event_id`, `payload jsonb`, `processed_at` | `provider_event_id` UNIQUE | v1 | Aucune politique (rôle serveur) |

### 9.7 Notifications

| Table | Colonnes clés | Contraintes | Version | Accès |
| --- | --- | --- | --- | --- |
| `notification` | `recipient_user_id`, `recipient_email`, `recipient_phone` (v1), `event_type`, `channel`, `payload jsonb`, `status`, `attempts`, `last_error`, `next_attempt_at`, `sent_at`, `read_at` | un destinataire au moins ; 5 essais au plus | MVP | R + `read_at` : `recipient_user_id = auth.uid()`. W : `private.notify(...)` |
| `notification_preference` | `event_type`, `channel`, `enabled` | UNIQUE (`agency_id`, `event_type`, `channel`) | v2 | `perm(notification_settings.manage)` |
| `message_template` | `key`, `channel`, `body` | UNIQUE (`agency_id`, `key`, `channel`) | v2 | idem |
| `push_subscription` (sans `agency_id`) | `user_id`, `endpoint` UNIQUE, `p256dh`, `auth` | — | v2 | soi |

### 9.8 Fonctions SQL et schéma `public_api`

| Fonction | Rôle | Version |
| --- | --- | --- |
| `private.is_member(agency_id)` | Membre actif de l'agence | MVP |
| `private.has_perm(agency_id, perm)` | `'all'`, `'own'` ou `NULL` | MVP |
| `private.my_member_id(agency_id)` | Id de la `membership` active | MVP |
| `private.audit(...)`, `private.notify(...)` | Écriture du journal et de la file | MVP |
| `public_api.get_agency_by_host(p_host)` | Agence, marque, coordonnées, mode de visite, frais par défaut, délai de réponse | MVP |
| `public_api.search_properties`, `get_property`, `get_similar_properties`, `get_home_sections`, `get_search_facets`, `get_legal_text` | Lecture publique (prennent `p_agency`) | MVP |
| `public_api.submit_inquiry(...)` | Limite, contact, demande, compteur, notifications | MVP |
| `public_api.track(p_agency, p_property_id, p_kind, p_ip_hash)` | Compteurs journaliers | MVP |
| `private.get_fedapay_secret(agency_id, kind)` | Lit Vault ; rôle serveur seulement | v1 |
| `public_api.get_available_slots`, `book_visit`, `get_visit_by_token`, `cancel_visit_by_token`, `reschedule_visit_by_token` | Créneaux et réservation | v1 |
| `private.is_platform_admin()`, `private.is_owner_of(property_id)`, `public_api.owner_property_stats` | Console et propriétaires | v2 |
| `platform.agency_stats()`, `platform.create_agency()` | Agrégats du super-admin, sans accès aux tables métier | v2 |

### 9.9 Enums

Toutes les valeurs, y compris celles des versions suivantes (ex. `pending_payment`, `slots`, `pending_review`), sont créées dès la migration MVP ; le code MVP ne les utilise pas. La colonne Version dit quand une valeur entre en usage.

| Enum | Valeurs | Version |
| --- | --- | --- |
| `agency_status` | `active`, `suspended` | MVP |
| `domain_kind` / `domain_status` | `subdomain`, `custom` / `pending`, `active`, `error` | MVP / v2 |
| `visit_booking_mode` | `contact_only`, `on_request` ; `slots` (v1) | MVP |
| `permission_scope` | `own`, `all` | MVP |
| `invitation_kind` | `member` ; `owner` (v2) | MVP |
| `transaction_type`, `price_period` | `rent`, `sale` ; `month`, `year`, `once` | MVP |
| `commission_kind` | `none`, `months`, `percent`, `amount` | MVP |
| `property_status` | `draft`, `published`, `reserved`, `rented`, `sold`, `archived` ; v3 : `pending_review`, `changes_requested`, `rejected` | MVP / v3 |
| `feature_value_type`, `feature_category` | `bool`, `number`, `text` ; `interior`, `exterior`, `security`, `documents` | MVP |
| `inquiry_kind`, `inquiry_status`, `inquiry_source` | `information`, `visit_request` ; `new`, `qualified`, `converted`, `refused`, `closed` ; `web_form`, `phone`, `walk_in`, `whatsapp` | MVP |
| `day_period` | `morning`, `afternoon`, `any` | MVP |
| `contact_stage` | `new`, `visit_scheduled`, `visited`, `negotiating`, `won`, `lost` | MVP |
| `consent_source`, `contact_event_type` | `web_form`, `oral`, `account` ; `note`, `name_change`, `stage_change`, `anonymized` | MVP |
| `visit_status` | `assigned`, `to_reassign`, `done`, `no_show`, `cancelled` ; v1 : `pending_payment`, `confirmed`, `expired` | MVP / v1 |
| `visit_booked_by`, `cancelled_by` | `member`, `visitor` (v1) ; `visitor`, `agency`, `system` | MVP |
| `cancel_reason` | `visitor_request`, `agency`, `agent_absent`, `property_unavailable`, `other` ; v1 : `visitor_late`, `payment_expired` | MVP |
| `late_policy`, `payment_status`, `payment_mode` | `keep`, `refund` ; `pending`, `paid`, `failed`, `expired`, `refund_due`, `refunded` ; `sandbox`, `live` | v1 |
| `report_interest`, `report_objection`, `report_next_step` | `high`, `medium`, `low` ; `price`, `condition`, `location`, `terms`, `other` ; `second_visit`, `negotiation`, `application`, `abandon` | v1 |
| `notification_channel`, `notification_status` | `in_app`, `email`, `sms` (v1), `web_push` (v2) ; `queued`, `sent`, `failed` | MVP |
| `legal_text_kind`, `stat_kind` | `legal_notice`, `privacy`, `terms` ; `view`, `inquiry`, `whatsapp_click` | MVP |

Libellés français, clés de permission et définitions : glossaire du référentiel (sections D.1 à D.3).

## 10. Décisions d'architecture (ADR)

Les 22 décisions sont acceptées par Thibaut le 5 déc. 2026 ; elles reprennent la liste J.1 du référentiel.

| ID | Décision | Statut | Alternative écartée | Conséquence | Version |
| --- | --- | --- | --- | --- | --- |
| ADR-01 | Une seule instance multi-agences : une application Next.js, un projet Supabase | Accepté | Une installation par agence | Coût bas ; l'isolation repose sur RLS et pgTAP | MVP |
| ADR-02 | `proxy.ts` réécrit tout hôte ≠ `NEXT_PUBLIC_APP_HOST` vers `app/sites/[site]/…`, sans lire la base ; le layout résout l'agence par `getAgencyByHost(host)` (`'use cache'`, `cacheTag('host:'+host)`, `cacheLife('hours')`) ; domaines non principaux → 301 | Accepté | Requête en base dans le proxy ; chemin `/agence-x` ; dossier `_sites` (non routable) | Pages publiques en cache par hôte ; `revalidateTag` à la publication, à la modification d'un bien, au changement de marque ou de domaine | MVP |
| ADR-03 | L'anonyme n'accède qu'à `public_api` (`SECURITY DEFINER`, `search_path=''`) ; écritures par Server Action + Turnstile ; adresse exacte dans `property_private_location` ; lecture serveur par `src/server/public/*` typé | Accepté | Vues par défaut (contournent RLS) ; clé secrète pour lire | Aucune donnée privée par la clé publique ; plus de SQL à tester | MVP |
| ADR-04 | Membres : e-mail + mot de passe ; visiteurs : numéro + code SMS (v1) ; propriétaires : numéro + code SMS (v2) ; pas de Google | Accepté | Compte e-mail pour tous ; OAuth Google | Coût SMS à partir de la v1 seulement | MVP / v1 / v2 |
| ADR-05 | Permissions en base, appliquées par RLS via `private.is_member()` et `private.has_perm()`, qui lisent `membership` ; rien dans le JWT ; revérification serveur des actions sensibles | Accepté | `agency_id` dans le JWT (Custom Access Token Hook) | Plusieurs agences par utilisateur ; désactivation immédiate ; une sous-requête indexée par politique | MVP |
| ADR-06 | MUI v9, thème `cssVariables: true` depuis `design/tokens.json` (design system « DIA »), `@mui/material-nextjs/v16-appRouter`, marque d'agence par `BrandThemeProvider`, contraste ≥ 4,5:1 | Accepté | CSS du design system à part ; Tailwind | Un seul système de style ; composants DIA recréés sur MUI | MVP |
| ADR-07 | Filtres publics dans l'URL ; formulaires react-hook-form + zod (schéma partagé) ; Redux Toolkit seulement pour l'état d'interface du back-office, store créé dans un fournisseur client | Accepté | Filtres et assistant dans Redux | Recherche partageable et rendue côté serveur | MVP |
| ADR-08 | FedaPay : un webhook par agence `POST /api/webhooks/fedapay/[agencyId]`, signature `X-FEDAPAY-SIGNATURE` vérifiée avec le secret de l'agence et du mode, transaction relue par l'API, idempotence par `provider_txn_id` et `payment_webhook_event`, réconciliation toutes les 15 min | Accepté | Webhook unique ; réconciliation en SQL pur | Chaque agence crée son webhook, guidée par B-59 | v1 |
| ADR-09 | Jobs par pg\_cron : SQL pur dans la base ; jobs HTTP par `net.http_post` → `/api/jobs/*` (Bearer `JOBS_SECRET`, URL et secret dans Vault) ; pas d'Edge Functions en MVP ni en v1 | Accepté | Vercel Cron ; Edge Functions Deno | Un seul environnement d'exécution ; routes de jobs idempotentes | MVP |
| ADR-10 | Notifications : table `notification` + adaptateurs `EmailSender` (MVP), `SmsSender` (v1), `WebPushSender` (v2), vidée chaque minute (`FOR UPDATE SKIP LOCKED`, 5 essais, délai croissant) | Accepté | Envoi direct dans l'action | Un échec d'envoi ne bloque jamais l'action | MVP |
| ADR-11 | Images réduites dans le navigateur, puis envoyées dans Storage par `createSignedUploadUrl` (Server Action qui vérifie `property.update`) ; `next/image` en `unoptimized` | Accepté | `sharp` côté serveur (limites de corps 1 Mo et 4,5 Mo) ; transformation Supabase | Envoi léger en 3G ; `sharp` non installé | MVP |
| ADR-12 | Vercel Pro dès que la démo est montrée à une agence ; Supabase gratuit pour la démo sans donnée réelle, Pro dès le pilote ; Hostinger de côté jusqu'après le pilote | Accepté | Vercel Hobby (usage non commercial) ; test Hostinger en parallèle | 20 $ + 25 $ par mois au pilote | MVP |
| ADR-13 | Monolithe modulaire : 4 modules au MVP, les autres avec leur version ; frontières vérifiées par `eslint-plugin-boundaries` ; écritures SQL entre modules par fonctions du module cible | Accepté | 8 modules dès la fondation | Moins de structure vide au MVP | MVP |
| ADR-14 | Domaine applicatif unique `app.<domaine-dia>` pour back-office, espace agent, console et espace propriétaire ; domaines d'agence pour P-\* et C-\* seulement ; cookies sans attribut `Domain` | Accepté | `/admin` sur chaque domaine d'agence | Une session et une PWA pour les membres ; redirections Auth courtes | MVP |
| ADR-15 | Secrets FedaPay dans Supabase Vault, lus seulement par `private.get_fedapay_secret()` (rôle serveur) ; champs en écriture seule dans B-59 | Accepté | Chiffrement maison ; clés en clair | Secrets chiffrés aussi dans les sauvegardes | v1 |
| ADR-16 | Réservation atomique : `book_visit()` en SQL, verrou consultatif par agence, contraintes d'exclusion et règle H.1 dans la même transaction | Accepté | Vérifier puis insérer côté Next | Pas de double réservation ; tests pgTAP | v1 |
| ADR-17 | Protection de l'OTP : Turnstile sur C-01 et O-01 ; Send SMS Hook → `/api/auth/send-sms` (Standard Webhooks), liste blanche d'indicatifs, plafond mensuel et alerte à 80 %, délai de 3 s pour le fournisseur | Accepté | Limites par défaut de Supabase seules | Pas de facture SMS imprévue | v1 |
| ADR-18 | Budget de performance (TRA-04) mesuré par Lighthouse à chaque déploiement ; un spike MUI sur P-01 et P-03, avant les autres écrans publics, tranche entre MUI partout et HTML + variables CSS sur les pages P-\* | Accepté | « Utilisable en 3 s en 3G », sans mesure | Le choix se fait sur une mesure (L-5) | MVP |
| ADR-19 | Sauvegardes : Supabase Pro quotidien + chaque semaine `supabase db dump` et copie du bucket des médias hors Supabase ; config Auth dans `supabase/config.toml` ; restauration testée avant le pilote ; perte 24 h au plus, rétablissement en 4 h | Accepté | Se fier aux sauvegardes Supabase seules (sans Storage) | Les photos sont récupérables | Sortie du MVP |
| ADR-20 | E-mail transactionnel (Brevo ou Resend, offre gratuite) en SMTP de Supabase Auth dès la fondation et par API derrière `EmailSender` ; SPF et DKIM ; modèles en français | Accepté (fournisseur ouvert : L-1) | SMTP intégré de Supabase (2 e-mails/h, équipe seulement) | Aucune invitation ne part sans lui | MVP |
| ADR-21 | Interfaces d'abord (MVP) : schéma SQL, types générés et seed d'abord ; écrans MVP sur des fonctions d'accès en implémentation fictive (`DIA_DATA_SOURCE=mock`) ; branchement réel (`supabase`) sans toucher aux écrans | Accepté | Écrans et données au fil de l'eau | Données fictives de la forme exacte des vraies ; navigation testée tôt | MVP |
| ADR-22 | Statistiques : compteurs journaliers `property_daily_stats`, sans cookie ni identifiant de session, jusqu'à la v3 ; suivi par session (`event`) seulement avec le bandeau P-09 | Accepté (avis juridique attendu : L-4) | Suivi par session dès la v1 | Pas de bandeau au MVP | MVP |

## 11. Structure du dépôt

Un dépôt Git, un paquet npm : l'application Next.js à la racine et le dossier `supabase/` à côté. Ce n'est pas un monorepo à espaces de travail ; on n'en fera un que si un deuxième livrable à déployer apparaît.

```
/AGENTS.md, /CLAUDE.md (@AGENTS.md), /.env.example, /next.config.ts, /package.json
/design/tokens.json, /design/icons/*.svg
/docs/{prd.md, inventaire-ecrans.md, architecture.md, plan.md, referentiel.md, textes-mvp.md,
       runbooks/{domaine.md, restauration.md, creer-agence.md}}
/scripts/{create-agency.ts, import-properties.ts, seed-demo.ts}
/supabase/{config.toml, migrations/, tests/ (pgTAP), seed.sql,
           seed/{cities.csv, neighborhoods-lome.csv, property-types.csv, features.csv, roles-permissions.csv}}
/src/proxy.ts
/src/app/(app)/…              domaine applicatif : connexion, invitation, agences, [agence]/…,
                               console (v2), proprietaire (v2)
/src/app/sites/[site]/…       sites publics (P-*, C-* en v1)
/src/app/api/jobs/*           notifications, backup-media ; v1 : reconcile-payments, reminders
/src/app/api/webhooks/fedapay/[agencyId]/route.ts   (v1)
/src/app/api/auth/send-sms/route.ts                 (v1)
/src/modules/{platform,catalog,crm,notifications}/
             {index.ts, actions.ts, data/{index.ts, mock.ts, supabase.ts}, components/}
/src/server/public/           lecture publique typée (types de public_api)
/src/server/admin/            seul endroit qui importe le client à clé secrète
/src/lib/supabase/{browser.ts, server.ts, types.ts}
/src/theme/, /src/components/dia/, /src/i18n/fr.ts
```

- `sites/[site]` est un segment routable ; un dossier préfixé par `_` ne le serait pas.
- `src/lib/supabase/types.ts` est généré par la CLI Supabase après chaque migration.
- Les modules `booking` et `payments` (v1), `owners` et `console` (v2), `recommendation` (v3) s'ajoutent sous `src/modules/` avec leur version.

| Domaine | Version | Routes |
| --- | --- | --- |
| Applicatif | MVP | `/connexion` (B-01), `/mot-de-passe-oublie` (B-02), `/nouveau-mot-de-passe` (B-03), `/invitation/[token]` (B-04), `/agences` (B-68), `/profil`, `/[agence]/tableau-de-bord` (B-06), `/[agence]/biens`, `/[agence]/demandes`, `/[agence]/visites`, `/[agence]/contacts`, `/[agence]/catalogue/{types,caracteristiques,quartiers}`, `/[agence]/equipe`, `/[agence]/parametres/{identite,domaine,visites,textes-legaux}`, `/[agence]/notifications` |
| Applicatif | v1 | `/[agence]/agent/…`, `/[agence]/paiements`, `/[agence]/journal` |
| Applicatif | v2 | `/console/…`, `/proprietaire/…` |
| Site d'agence | MVP | `/`, `/biens`, `/biens/[reference]/[slug]`, `…/photos`, `…/question`, `…/question/envoyee`, `…/visite`, `…/visite/envoyee`, `/contact`, `/legal/[kind]` |
| Site d'agence | v1 | `…/reserver`, `/compte/connexion`, `/compte/visites`, `/compte/visites/[id]`, `/visite/[token]`, `/compte/profil` |

Sitemap et robots sont produits par hôte. Les écrans (états, points d'entrée) sont décrits dans l'Doc.

## 12. Bibliothèques

Les versions majeures sont fixées ci-dessous et les versions exactes verrouillées par `package-lock.json` (npm). Une dépendance s'installe à la version du produit qui en a besoin, pas avant.

Vérification du 5 déc. 2026 : versions sur le registre npm ; API sur Context7 (`proxy.ts` de Next.js, `AppRouterCacheProvider` de MUI, `getAll`/`setAll` et clé publiable de `@supabase/ssr`, Zod 4). L'entrée `v16-appRouter` figure dans les `exports` de `@mui/material-nextjs@9.6.0`.

| Paquet | Plage fixée | Dernière vérifiée | Rôle | Version produit |
| --- | --- | --- | --- | --- |
| `next` | `^16` | 16.5.0 | Application, `proxy.ts` | MVP |
| `react`, `react-dom` | `^19` | 19.3.1 | — | MVP |
| `typescript` | `~5.9` | 5.9.3 | `eslint-config-next@16.5` exige `<6.1` ; la 7.0.2 publiée n'est pas compatible | MVP |
| `@mui/material`, `@mui/material-nextjs` | `^9` | 9.6.0 | Composants, `v16-appRouter` | MVP |
| `@emotion/react`, `@emotion/styled`, `@emotion/cache` | `^11` | 11.14.x | Moteur de style de MUI v9 | MVP |
| `@mui/x-date-pickers` + `dayjs` | `^9` / `^1` | 9.19.0 / 1.11.23 | Date de P-10 et B-26 | MVP |
| `@supabase/supabase-js` | `^2` | 2.120.0 | Accès aux données | MVP |
| `@supabase/ssr` | `~0.12` (0.x : mineure fixée) | 0.12.7 | Session en cookies (`getAll`/`setAll`) | MVP |
| `supabase` (CLI, dev) | `^3` | 3.5.0 | Base locale, migrations, types, `supabase test db` | MVP |
| `@reduxjs/toolkit`, `react-redux` | `^2` / `^9` | 2.16.0 / 9.3.1 | État d'interface du back-office | MVP |
| `react-hook-form` | `^7` | 7.92.0 | Formulaires | MVP |
| `zod` | `^4` | 4.6.7 | Validation partagée | MVP |
| `@hookform/resolvers` | `^7` | 7.0.12 | Pont react-hook-form ↔ zod | MVP |
| `libphonenumber-js` | `^1` | 1.13.18 | E.164 | MVP |
| `@marsidev/react-turnstile` | `^1` | 1.6.4 | CAPTCHA | MVP |
| `server-only` | `0.0.1` | 0.0.1 | Interdit l'import client du code serveur | MVP |
| `@sentry/nextjs` | `^11` | 11.23.0 | Erreurs | Sortie du MVP |
| `eslint` + `eslint-config-next` | `^9` / `^16` | — / 16.5.0 | Lint (eslint 10 non vérifié avec la config Next) | MVP (dev) |
| `eslint-plugin-boundaries` | `^7` | 7.4.5 | Frontières des modules | MVP (dev) |
| `prettier` | `^3` | 3.10.2 | Formatage | MVP (dev) |
| `vitest`, `@testing-library/react` | `^5` / `^16` | 5.1.2 / 16.3.3 | Tests unitaires | MVP (dev) |
| `@playwright/test` | `^1` | 1.65.2 | Bout en bout | MVP (dev) |
| `fedapay` | `^1` | 1.2.5 | SDK, `Webhook.constructEvent` | v1 |
| `leaflet`, `react-leaflet` | `^1.9` / `^5` | 1.9.4 / 5.0.0 | Carte OSM (cercle décalé) | v1 |
| `web-push` | `^4` | 4.0.0 | Notification web | v2 |
| `@vercel/sdk` | `^1` | 1.28.72 | Domaines par API | v2 |

Ce qu'on n'installe pas :

- Prisma : il se connecte avec un rôle qui contourne RLS. Le schéma vit dans les migrations Supabase.
- `sharp` : les photos sont réduites dans le navigateur (ADR-11).
- Tailwind, une autre bibliothèque de style, un pack d'icônes tiers : le thème MUI et les icônes DIA en SVG suffisent (ADR-06).
- Axios, NextAuth : `fetch` et Supabase Auth couvrent ces besoins.
- RTK Query : pas au MVP ; seulement si un écran client de la v1 doit se rafraîchir seul.

## 13. Risques techniques

Le risque le plus grave est une fuite entre agences ; chaque parade ci-dessous est un test, une limite ou une alerte, pas une consigne.

| Risque | Effet | Parade | Version |
| --- | --- | --- | --- |
| Politique RLS oubliée sur une table | Fuite de données entre agences | Test pgTAP qui échoue si une table de `public` n'a pas de politique ; test croisé agence A / agence B en CI | MVP |
| Fonction `public_api` ou requête serveur qui renvoie une colonne privée | Adresse exacte exposée | Table `property_private_location` absente de `public_api` ; types publics dans `src/server/public` ; test e2e sur le HTML de P-03 | MVP |
| Spam des formulaires publics | Contacts et notifications en masse | Turnstile + `rate_limit` (5 par numéro, 20 par IP, par heure) | MVP |
| MUI trop lourd pour les pages publiques | Budget TRA-04 dépassé en 3G | Spike P-01 et P-03 avant les autres écrans publics ; Lighthouse bloque le déploiement ; repli HTML + variables CSS (L-5) | MVP |
| Cache d'agence ou de page non purgé | Marque ou bien périmé sur le site | `revalidateTag` dans chaque action concernée ; critères BO-12 et VIS-10 (visible en 1 min au plus) | MVP |
| E-mails non délivrés | Invitations bloquées, demandes non vues | SMTP personnalisé dès la fondation, SPF et DKIM vérifiés ; centre in-app en parallèle | MVP |
| Projet Supabase gratuit mis en pause après une semaine d'inactivité | Démo indisponible devant une agence | Ouvrir la démo la veille ; passer en Pro dès qu'une donnée réelle est saisie | MVP |
| Perte de données ou de photos | Pilote arrêté | Dump et copie des médias chaque semaine ; restauration testée avant le pilote (ADR-19) | Sortie du MVP |
| Un seul développeur | Panne ou départ = arrêt | Migrations versionnées, `AGENTS.md`, runbooks, tests en CI, référentiel unique | Tous |
| Webhook FedaPay perdu, rejoué ou mal configuré par l'agence | Visite payée non confirmée, ou confirmée deux fois | Idempotence (`payment_webhook_event`, `provider_txn_id`) ; réconciliation toutes les 15 min ; alerte I-20 ; guide pas à pas dans B-59 | v1 |
| Double réservation d'un créneau | Deux visiteurs au même moment | `book_visit` atomique sous verrou consultatif + exclusions GiST ; test pgTAP de concurrence | v1 |
| SMS non livrés sur Togocom ou Moov | Visiteur bloqué à la connexion | Mesure de l'agrégateur avant la sortie v1 (L-7) ; `SmsSender` remplaçable | v1 |
| Abus de l'OTP (SMS vers des numéros surtaxés) | Facture SMS imprévue | Turnstile, liste blanche `+228`, plafond mensuel, alerte à 80 % (ADR-17) | v1 |
