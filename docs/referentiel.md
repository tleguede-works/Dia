# DIA — Référentiel unique (rév. 2, 5 déc. 2026)

Source unique des noms, versions, données, statuts et droits pour le PRD, l'inventaire des écrans, le dossier d'architecture et le plan. En cas de conflit avec un autre document, ce référentiel l'emporte ; seul `audit/DECISIONS.md` (5 déc. 2026, 13:41) l'emporte sur lui. La rév. 2 intègre les 10 arbitrages finaux de Lara (5 déc. 2026).

Conventions de lecture :
- Versions du produit : **MVP, v1, v2, v3**, et rien d'autre (pas de « phase », pas de « v1.1 »). Le pilote (1 à 2 agences en marque blanche) tourne sur le MVP. Les révisions de documents s'écrivent « rév. N ».
- Noms techniques en anglais, interface en français. Correspondance : section D.
- « Membre » = ligne `membership`. Une colonne `*_id` qui désigne un membre pointe vers `membership.id`. Une colonne `*_user_id` pointe vers `auth.users.id`.
- `(arb.)` = arbitrage pris dans ce référentiel entre des rapports qui divergent, justifié en une ligne.

---

## A. Échelle des versions

### A.1 Définition des versions

| Version | Contenu | Condition de sortie |
|---|---|---|
| MVP | Site public par agence ; demande d'information et demande de visite sans compte ; visites simples (date + agent, sans créneau ni paiement) ; back-office (biens, fraîcheur, catalogue, quartiers, demandes, contacts, équipe, paramètres) ; e-mail + in-app + liens WhatsApp ; ouverture d'agence par script. | Pilote en production : Vercel Pro, Supabase Pro, domaines des agences, SMTP vérifié (SPF/DKIM), restauration testée (ADR-19), validation par le juriste (L-4), Sentry, import des biens existants par script, critères de la section K verts. |
| v1 | Créneaux, compte visiteur par numéro + code SMS, paiement FedaPay, politique d'annulation, paiements et remboursement manuel, espace agent (PWA), absences, carte, consultation du journal, SMS. | Agrégateur SMS choisi et mesuré sur Togocom et Moov (L-7), tests FedaPay en bac à sable (VIS-07), tuiles de carte choisies (L-8). |
| v2 | Propriétaire en lecture (invité par l'agence), console plateforme, rôles personnalisés, import en libre-service, domaine géré par API Vercel, modèles et préférences de notification, notification web. | La console a ouvert au moins une agence sans script ; au moins un propriétaire d'une agence pilote suit ses biens dans son espace ; un rôle personnalisé est utilisé ; tous les critères d'acceptation des exigences v2 passent. |
| v3 | Dépôt de biens par les propriétaires et validation, score « Recommandés » et personnalisation, bandeau de consentement + suivi par session, plateforme centrale (marketplace : périmètre à spécifier avant v3). | — |

### A.2 Blocs fonctionnels

| Bloc | Version | Exigences | Écrans | Tables |
|---|---|---|---|---|
| Fondation : schéma, RLS, seed, script d'ouverture d'agence | MVP | PLAT-04, TRA-02, TRA-08 | B-04 | `agency`, `agency_domain`, `agency_settings`, `profile`, `role`, `permission`, `role_permission`, `membership`, `invitation`, `audit_log`, `rate_limit` |
| Accès membre, profil, choix d'agence | MVP | ACC-01 à ACC-05, BO-23 | B-01 à B-04, B-07, B-08, B-68, E-05 | `profile`, `membership`, `invitation` |
| Site public : accueil, recherche, fiche, galerie, contact, légal, menu | MVP | PUB-01 à PUB-05, PUB-08 à PUB-11, PUB-15 | P-01 à P-04, P-07, P-08, C-08 | `property`, `property_media`, `property_feature`, `property_type`, `feature`, `city`, `neighborhood`, `agency_legal_text` |
| Demande d'information | MVP | PUB-06, PUB-14, VIS-06, TRA-06 | P-05, P-06 | `contact`, `inquiry`, `rate_limit` |
| Demande de visite sans compte + mode de visite | MVP | PUB-07, PUB-13, VIS-02, VIS-10 | P-10, P-11, B-55 | `inquiry`, `agency_settings` |
| Biens au back-office, mise en avant | MVP | BO-02, BO-03, BO-04 | B-10 à B-14 | `property`, `property_private_location`, `property_media`, `property_feature` |
| Fraîcheur (30 + 15 j) | MVP | BO-05 | B-15, B-16 | `property` (colonnes de fraîcheur) |
| Catalogue et quartiers | MVP | BO-06, BO-19 | B-37 à B-42 | `property_type`, `feature`, `property_type_feature`, `city`, `neighborhood` |
| Demandes | MVP | BO-07 | B-20 à B-22 | `inquiry` |
| Visites simples (liste, détail, programmer/convertir, annuler, statut) | MVP | BO-08 | B-23, B-25, B-26, B-29, B-67 | `visit` |
| Contacts (dont anonymisation) | MVP | BO-09, BO-20, VIS-06 | B-30 à B-33, B-66 | `contact`, `contact_event` |
| Équipe : inviter, désactiver, rôle par défaut | MVP | BO-11, ACC-03, ACC-04 | B-43 à B-45 | `membership`, `invitation`, `role` |
| Paramètres (identité, domaine en lecture, mode de visite + frais, textes légaux) | MVP | BO-12, PUB-11 | B-53 à B-56 | `agency`, `agency_domain`, `agency_settings`, `agency_legal_text` |
| Accueil, premiers pas | MVP | BO-01, BO-15 | B-05, B-06 | — |
| Notifications e-mail + in-app + liens WhatsApp | MVP | NOT-01 à NOT-03 | B-09, B-21, B-25 | `notification` |
| Journal d'audit (écriture) | MVP | BO-13 | — | `audit_log` |
| Statistiques agrégées sans cookie | MVP | TRA-07 | B-11 | `property_daily_stats` |
| Pages système | MVP | TRA-01 | E-01 à E-05 | — |
| Créneaux, compte visiteur, réservation, gestion de sa visite | v1 | PUB-17, VIS-01, VIS-04, VIS-08, VIS-09, VIS-11, VIS-12, ACC-06 | P-12, P-16, C-01 à C-07, B-57 | `visit_slot_rule`, `slot_exception`, `visit` (colonnes v1), `visit_history` |
| Paiement FedaPay | v1 | VIS-03, VIS-05, VIS-07, VIS-13 | P-13 à P-15, B-59 | `payment`, `payment_webhook_event`, `agency_payment_config` + Vault |
| Paiements et remboursement manuel | v1 | BO-10 | B-34 à B-36 | `payment` |
| Visites complètes (calendrier, affectation, report) | v1 | BO-24 | B-24, B-27, B-28 | `visit`, `visit_history` |
| Absences | v1 | VIS-14 | B-48, B-49 | `member_absence` |
| Espace agent PWA | v1 | AG-01 à AG-06, AG-09 | A-01 à A-06, E-07 | `visit_report` |
| Carte (cercle décalé) | v1 | PUB-12 | P-03 | `property` (colonnes publiques), `property_private_location` (GPS exact) |
| SMS visiteur | v1 | NOT-04 | C-03, P-16 | `notification` |
| Accueil v1, consultation du journal | v1 | BO-17, BO-18 | B-06, B-63, B-64 | `audit_log` |
| Propriétaire en lecture | v2 | PRO-01, PRO-04 à PRO-06, ACC-07 | O-01 à O-03, O-06, B-50 à B-52 | `property_owner`, `invitation` (kind `owner`) |
| Agent : biens à confirmer, relances | v2 | AG-07, AG-08 | A-07 à A-09 | `contact` (`assigned_member_id`, `next_follow_up_at`) |
| Console plateforme, site suspendu | v2 | PLAT-01 à PLAT-03, PLAT-05 | S-01 à S-06, E-06 | `platform_admin`, `platform_setting` |
| Rôles personnalisés | v2 | BO-14 | B-46, B-47 | `role`, `role_permission` |
| Modèles et préférences de notification ; notification web | v2 | BO-16, NOT-05 | B-60 à B-62, A-05 | `message_template`, `notification_preference`, `push_subscription` |
| Import libre-service ; domaine par API | v2 | BO-21, BO-22 | B-65, B-54, S-04 | `agency_domain` (`status`) |
| Dépôt et validation par les propriétaires | v3 | PRO-02, PRO-03 | O-04, O-05, B-17 à B-19 | `property` (statuts v3, `review_note`) |
| Recommandation, consentement, suivi par session | v3 | REC-01, REC-02, PUB-16 | S-07, P-02, P-03, P-09 | `event`, `platform_setting` (poids) |

---

## B. Exigences

Priorité : Must / Should. « Tech » = exigence non fonctionnelle, sans écran propre. Les ID du PRD sont conservés. Les nouveaux ID prennent la suite de chaque famille.

### B.1 Site public (PUB)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| PUB-01 | L'accueil montre, dans cet ordre, « À la une » (au plus 6 biens mis en avant), « Nouveautés » (au plus 8 biens publiés depuis 14 jours ou moins) et une rubrique par catégorie (Location, Vente, Terrains ; au plus 8 biens), et masque toute rubrique vide. | Must | MVP |
| PUB-02 | La recherche filtre par transaction, type, ville, quartier, budget minimal et maximal, et par les caractéristiques `is_filterable`. Les filtres vivent dans l'URL. La page affiche 20 résultats. | Must | MVP |
| PUB-03 | Tris disponibles : « Recommandés » (par défaut ; règle H.7 jusqu'à la v3), « Plus récents », « Prix croissant », « Prix décroissant ». | Must | MVP |
| PUB-04 | La fiche affiche les photos, le prix et la périodicité, l'avance et la caution (en mois), la commission, les frais de visite, les caractéristiques avec icônes et la description, sans clic sur un écran de 360 px. | Must | MVP |
| PUB-05 | La localisation publique se limite à la ville, au quartier et au point de repère. Aucune carte au MVP. | Must | MVP |
| PUB-06 | La demande d'information demande le nom, le numéro WhatsApp, un e-mail facultatif, un message de 1 000 caractères au plus et une case de consentement obligatoire. | Must | MVP |
| PUB-07 | La demande de visite sans compte demande le nom, le numéro WhatsApp, le jour souhaité (aujourd'hui à J+30), le moment (matin, après-midi, indifférent), un message facultatif et le consentement. Elle crée une `inquiry` de `kind = visit_request`. | Must | MVP |
| PUB-08 | La fiche affiche au plus 4 biens similaires selon la règle H.8, sans score. | Must | MVP |
| PUB-09 | Le bouton « Contacter sur WhatsApp » ouvre `wa.me` avec un message prérempli (référence et titre du bien). Le clic est compté dans `property_daily_stats`. | Should | MVP |
| PUB-10 | Le partage d'une fiche produit un aperçu Open Graph (titre, photo 1200×630 JPEG, prix) rendu côté serveur, sur le domaine principal de l'agence. | Should | MVP |
| PUB-11 | Chaque site porte le logo, les couleurs et les coordonnées de son agence (téléphone, WhatsApp, e-mail, adresse, horaires), sur son sous-domaine ou son domaine. Il n'affiche que les biens de cette agence. | Must | MVP |
| PUB-12 | La carte de la fiche montre un cercle de 300 m dont le centre est décalé de 100 à 250 m du point exact. Ce décalage est fixé à l'enregistrement. | Should | v1 |
| PUB-13 | L'action principale de la fiche dépend de `visit_booking_mode` : `contact_only` → « Une question » ; `on_request` → « Demander une visite » ; `slots` (v1) → « Programmer une visite ». Un bien `reserved` n'a pas d'action de visite. | Must | MVP |
| PUB-14 | Les formulaires publics sont protégés par Cloudflare Turnstile et par des limites : 5 envois par numéro et par heure, 20 par IP et par heure. | Must | MVP |
| PUB-15 | Les pages légales (mentions, confidentialité, conditions) affichent le texte de l'agence, ou à défaut le texte par défaut de la plateforme avec le nom de l'agence. | Must | MVP |
| PUB-16 | Un bandeau de consentement active le suivi par session (`event`). | Should | v3 |
| PUB-17 | Un visiteur connecté choisit un créneau libre, voit les frais et la politique d'annulation, paie si les frais sont supérieurs à 0, et reçoit sa confirmation à l'écran et par SMS. | Must | v1 |

### B.2 Visites et paiement (VIS)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| VIS-01 | L'agence définit ses heures d'ouverture aux visites par jour de la semaine, la durée d'une visite et des exceptions par date (fermeture ou horaires spéciaux). | Must | v1 |
| VIS-02 | Les frais de visite ont une valeur par défaut d'agence (`default_visit_fee`, 0 = gratuite) et une valeur facultative par bien (`property.visit_fee`). Ils sont affichés dès le MVP. Ils ne sont payés en ligne qu'à partir de la v1. | Must | MVP |
| VIS-03 | Chaque agence utilise son propre compte FedaPay. DIA n'encaisse jamais pour une agence. | Must | v1 |
| VIS-04 | Une visite en attente de paiement bloque le créneau 30 min, puis passe `expired`. | Must | v1 |
| VIS-05 | Le paiement n'est confirmé que par le webhook FedaPay vérifié ou par la réconciliation, jamais par le retour du navigateur. | Must | v1 |
| VIS-06 | Toute demande ou visite crée ou retrouve une fiche contact par `(agency_id, phone_e164)` (règle H.5). | Must | MVP |
| VIS-07 | FedaPay est testé en bac à sable avant toute mise en production. | Must | v1 |
| VIS-08 | Le visiteur gère sa visite (voir, reporter, annuler, suivre son remboursement) depuis « Mes visites » ou par un lien à jeton, valable jusqu'à la fin de la visite + 7 jours. | Must | v1 |
| VIS-09 | Un créneau n'est proposé que si la règle de capacité H.1 le permet. | Must | v1 |
| VIS-10 | Mode de visite de l'agence : `contact_only` ou `on_request` au MVP ; `slots` en v1. Valeur par défaut : `on_request`. | Must | MVP |
| VIS-11 | Réserver un créneau exige un compte visiteur, ouvert par numéro + code SMS. Naviguer et faire une demande n'en exigent pas. | Must | v1 |
| VIS-12 | La politique d'annulation (H.2) s'applique avec les valeurs figées au moment de la réservation. | Must | v1 |
| VIS-13 | Un paiement reçu pour une visite `expired` ou `cancelled` réactive la visite si le créneau est libre. Sinon, il passe `refund_due`. | Must | v1 |
| VIS-14 | Un membre déclare ses absences. Un absent ne compte pas dans la capacité. Ses visites en conflit passent `to_reassign`. | Should | v1 |

### B.3 Back-office (BO)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| BO-01 | Cartes de l'accueil au MVP, chacune visible selon la permission : nouvelles demandes d'information et de visite, visites des 7 prochains jours, visites `to_reassign`, biens à confirmer, biens masqués. | Must | MVP |
| BO-02 | Un bien se crée en 5 étapes : informations, conditions, caractéristiques, photos (avec couverture), localisation (publique et privée). Le brouillon est gardé à chaque étape. | Must | MVP |
| BO-03 | Les statuts d'un bien suivent la machine F.1. « Masqué » n'est pas un statut : il est calculé. | Must | MVP |
| BO-04 | Un bien se met en avant jusqu'à une date (`featured_until`). Au plus `max_featured` (6 par défaut) biens sont mis en avant en même temps. | Must | MVP |
| BO-05 | La disponibilité se confirme tous les 30 jours. À J+30, le bien descend dans le tri et une notification part. À J+45, il est masqué. | Must | MVP |
| BO-06 | Le catalogue (types de biens, caractéristiques avec nom, icône, type de valeur, unité, catégorie, filtrable) est copié depuis la liste de départ à la création de l'agence. L'agence peut l'étendre. | Must | MVP |
| BO-07 | Les demandes se listent, se qualifient, se refusent (motif obligatoire), se closent et se convertissent en visite. | Must | MVP |
| BO-08 | Visites simples : liste, détail, programmer (date, heure, agent) ou convertir une demande, annuler, marquer effectuée ou client absent. Ni créneau ni paiement. | Must | MVP |
| BO-09 | La fiche contact montre l'historique (demandes, visites, notes, changements) et l'étape (F.5). | Must | MVP |
| BO-10 | Paiements : liste, détail, statut, marquage « remboursé » avec une référence obligatoire. | Must | v1 |
| BO-11 | Équipe : inviter par e-mail avec un rôle par défaut, changer de rôle par défaut, désactiver, réactiver, renvoyer une invitation. | Must | MVP |
| BO-12 | Paramètres au MVP : identité et marque, coordonnées, domaine (lecture seule + « demander un changement »), mode de visite et frais par défaut, minimum de photos, délai de réponse annoncé, textes légaux. | Must | MVP |
| BO-13 | Le serveur écrit dans `audit_log` les actions sensibles : publication et dépublication, archivage, changement de rôle, désactivation, anonymisation d'un contact, changement de mode de visite. Les remboursements s'y ajoutent en v1. | Must | MVP |
| BO-14 | L'agence crée ses rôles ou duplique un rôle par défaut. Les rôles par défaut ne sont pas modifiables. | Should | v2 |
| BO-15 | La page « Premiers pas » liste les étapes d'activation (identité, mode de visite, quartiers, premier bien, inviter l'équipe) avec leur état. | Should | MVP |
| BO-16 | L'agence règle ses préférences de notification par événement et par canal, et modifie les modèles de messages. | Should | v2 |
| BO-17 | Cartes ajoutées à l'accueil en v1 : paiements à rembourser, comptes rendus manquants (visite `done` sans compte rendu après J+1), visites du jour. | Must | v1 |
| BO-18 | Le journal d'audit se consulte (liste filtrable, détail avant/après). | Should | v1 |
| BO-19 | L'agence gère sa liste de quartiers, copiée à sa création depuis la liste de départ de sa ville. Un quartier utilisé par un bien ne se supprime pas : il se désactive. | Must | MVP |
| BO-20 | Un contact peut être anonymisé à sa demande (règle H.5). | Must | MVP |
| BO-21 | L'agence importe des biens elle-même depuis un fichier CSV. | Should | v2 |
| BO-22 | L'agence ajoute un domaine propre ; DIA l'enregistre par l'API Vercel et en affiche le statut. | Should | v2 |
| BO-23 | Un membre de plusieurs agences choisit l'agence sur laquelle il travaille. | Must | MVP |
| BO-24 | Visites complètes : calendrier, affectation d'un agent parmi les assignables libres, report selon H.2. | Must | v1 |

### B.4 Espace agent (AG)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| AG-01 | « Mes visites » montre aujourd'hui puis les visites à venir, avec l'heure, le bien, le quartier et le nom du contact. | Must | v1 |
| AG-02 | Le détail d'une visite montre l'adresse exacte, un lien Google Maps, un bouton d'appel et un bouton WhatsApp avec un message de confirmation prérempli. | Must | v1 |
| AG-03 | L'agent passe sa visite `done` ou `no_show`. | Must | v1 |
| AG-04 | Le compte rendu se fait en 4 touches et une note facultative : intérêt, objections, suite, note. | Must | v1 |
| AG-05 | Le compte rendu met à jour l'étape du contact (F.5). | Must | v1 |
| AG-06 | L'agent reçoit une notification e-mail + in-app à chaque affectation. | Must | v1 |
| AG-07 | « Mes contacts à relancer » liste les contacts dont `next_follow_up_at` est atteint. | Should | v2 |
| AG-08 | L'agent confirme la disponibilité de ses biens depuis l'espace agent. | Should | v2 |
| AG-09 | L'espace agent est installable (PWA) et affiche un état hors-ligne. | Must | v1 |

### B.5 Propriétaire (PRO)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| PRO-01 | Le propriétaire est invité par l'agence (lien par SMS ou WhatsApp) et s'inscrit par numéro + code. Il n'y a pas d'ouverture de compte spontanée. | Must | v2 |
| PRO-02 | Le propriétaire dépose un bien (mêmes étapes que BO-02, champs réduits), qui passe `pending_review`. | Must | v3 |
| PRO-03 | L'agence publie un bien déposé, demande une correction ou le refuse avec un motif. | Must | v3 |
| PRO-04 | Le propriétaire voit la liste de ses biens avec leur statut et l'indicateur « masqué ». | Must | v2 |
| PRO-05 | Par bien, le propriétaire voit les vues, les demandes, le nombre et les dates de visites, sans nom ni numéro de visiteur. | Should | v2 |
| PRO-06 | Le propriétaire confirme la disponibilité de son bien sur demande. | Should | v2 |

### B.6 Plateforme (PLAT) et recommandation (REC)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| PLAT-01 | Le super-admin crée une agence depuis la console : nom, préfixe de référence, sous-domaine, premier gestionnaire invité. | Must | v2 |
| PLAT-02 | Le super-admin suspend ou réactive une agence. Le site d'une agence suspendue affiche E-06. | Must | v2 |
| PLAT-03 | Le super-admin voit l'état de chaque agence (dernière activité, nombre de biens, de demandes et de visites), par agrégats uniquement. | Should | v2 |
| PLAT-04 | Avant la console, `scripts/create-agency.ts` crée l'agence, son domaine, ses réglages et son catalogue de départ, puis envoie l'invitation du premier gestionnaire. | Must | MVP |
| PLAT-05 | Les réglages de la plateforme (fournisseurs, textes légaux par défaut, maintenance) se règlent dans la console. | Should | v2 |
| REC-01 | Le tri « Recommandés » utilise un score pondéré (mise en avant, nouveauté, qualité, popularité, malus de fraîcheur), avec des poids réglables sans déploiement. | Should | v3 |
| REC-02 | Les rubriques et les biens similaires sont personnalisés selon le suivi par session consenti. | Should | v3 |

### B.7 Comptes (ACC), notifications (NOT), transverse (TRA)

| ID | Exigence | Prio. | Version |
|---|---|---|---|
| ACC-01 | Le membre se connecte par e-mail et mot de passe sur `app.<domaine-dia>`. Le message d'échec ne dit pas si l'e-mail existe. | Must | MVP |
| ACC-02 | « Mot de passe oublié » envoie un lien valable 1 h. Le message de confirmation est le même que l'adresse existe ou non. | Must | MVP |
| ACC-03 | Une invitation est valable 7 jours. L'invité définit son mot de passe et arrive dans son agence. | Must | MVP |
| ACC-04 | Un membre désactivé perd l'accès à sa requête suivante. Son historique reste. Ses visites à venir passent `to_reassign`. | Must | MVP |
| ACC-05 | Le membre consulte et modifie son profil (nom, téléphone) et son mot de passe. | Must | MVP |
| ACC-06 | Le visiteur consulte et modifie son profil (nom, e-mail facultatif). | Should | v1 |
| ACC-07 | Le propriétaire se connecte par numéro + code SMS. | Must | v2 |
| NOT-01 | Les e-mails du MVP partent selon la matrice I : invitation, réinitialisation, nouvelle demande, visite programmée ou annulée, bien à confirmer, bien masqué, visite à réaffecter. | Must | MVP |
| NOT-02 | Le centre de notifications in-app (cloche) liste les notifications du membre, non lues d'abord. | Must | MVP |
| NOT-03 | Des liens WhatsApp préremplis, que le membre envoie lui-même, existent dans la demande (réponse) et dans la visite (confirmation, annulation). | Must | MVP |
| NOT-04 | Le visiteur reçoit des SMS : code, confirmation, rappel la veille à 18 h, report, annulation, remboursement. | Must | v1 |
| NOT-05 | Le membre reçoit des notifications web s'il les autorise (PWA installée sur iPhone). | Should | v2 |
| TRA-01 | Pages système : E-01 (404), E-02 (403), E-03 (500), E-04 (maintenance), E-05 (lien expiré). | Must | MVP |
| TRA-02 | Isolation : RLS sur toutes les tables du schéma `public` ; un test pgTAP échoue si une table n'a pas de politique. | Must (Tech) | MVP |
| TRA-03 | L'adresse exacte et le GPS exact ne sont jamais envoyés au navigateur public. | Must (Tech) | MVP |
| TRA-04 | Budget de performance de P-03 : LCP < 3 s et JS initial ≤ 200 Ko compressés (Lighthouse mobile, Slow 4G, CPU ×4), score Performance ≥ 80. | Must (Tech) | MVP |
| TRA-05 | Toutes les pages P-* et l'espace agent sont conçus pour 360 px, sans défilement horizontal, avec des cibles tactiles ≥ 44 px. | Must (Tech) | MVP |
| TRA-06 | Le consentement est enregistré avec sa date et sa source (`consent_at`, `consent_source`). | Must | MVP |
| TRA-07 | Les vues, demandes et clics WhatsApp sont comptés en compteurs journaliers par bien, sans cookie ni identifiant de session, et affichés sur B-11 (30 derniers jours). | Should | MVP |
| TRA-08 | Formats : fuseau `Africa/Lome`, FCFA entiers, E.164, dates en français (H.10). | Must (Tech) | MVP |
| TRA-09 | Sauvegardes : base quotidienne (Supabase Pro), plus chaque semaine un dump et une copie des médias hors Supabase. La restauration est testée avant le pilote. | Must (Tech) | MVP |

**Total : 98 exigences.** MVP 51, v1 26, v2 16, v3 5. Les exigences fonctionnelles du MVP ont toutes au moins un écran MVP. Les exigences « Tech » (TRA-02 à TRA-05, TRA-08, TRA-09) et BO-13 (écriture côté serveur) n'ont pas d'écran.

---

## C. Écrans

Types : Liste, Lecture, Formulaire, Assistant, Vue, Système. Les ID de l'inventaire v0.2 sont conservés. Nouveaux écrans : B-66, B-67, B-68, S-07. Retiré : B-58 (fusionné dans B-55).

### C.1 Site public (domaine de l'agence)

| ID | Nom | Type | Exigences | Point d'entrée | Version |
|---|---|---|---|---|---|
| P-01 | Accueil | Vue | PUB-01, PUB-11 | URL du site ; logo de toute page P-* | MVP |
| P-02 | Résultats de recherche | Liste | PUB-02, PUB-03, REC-01, REC-02 | P-01 (recherche, rubriques) ; C-08 (Louer, Acheter) | MVP |
| P-03 | Fiche d'un bien | Lecture | PUB-04, PUB-05, PUB-08, PUB-09, PUB-10, PUB-12, PUB-13, VIS-02, REC-02 | P-01, P-02, P-03 (similaires) ; lien partagé | MVP |
| P-04 | Galerie photos plein écran | Lecture | PUB-04 | P-03 | MVP |
| P-05 | Demande d'information | Formulaire | PUB-06, PUB-14, TRA-06 | P-03 (« Une question ») | MVP |
| P-06 | Demande envoyée | Lecture | PUB-06 | P-05 | MVP |
| P-07 | Contact de l'agence | Lecture | PUB-11 | C-08 ; pied de page | MVP |
| P-08 | Pages légales | Lecture | PUB-15 | Pied de page ; P-05 ; P-10 | MVP |
| P-09 | Bandeau de consentement au suivi | Système | PUB-16 | Première visite du site | v3 |
| P-10 | Demander une visite (sans compte) | Formulaire | PUB-07, PUB-14, VIS-10, TRA-06 | P-03 (« Demander une visite », mode `on_request`) | MVP |
| P-11 | Visite demandée | Lecture | PUB-07 | P-10 | MVP |
| P-12 | Choix du créneau | Assistant | PUB-17, VIS-01, VIS-09 | P-03 (« Programmer une visite », mode `slots`) | v1 |
| P-13 | Frais et paiement | Assistant | VIS-02, VIS-03, VIS-04, VIS-12 | P-12 (après C-01) | v1 |
| P-14 | Paiement en attente | Système | VIS-04, VIS-05 | P-13 | v1 |
| P-15 | Paiement échoué ou abandonné | Système | VIS-04, VIS-05 | Retour FedaPay ; P-14 | v1 |
| P-16 | Visite confirmée | Lecture | PUB-17, VIS-08, NOT-04 | P-14 ; P-12 (visite gratuite) | v1 |
| C-01 | Connexion par numéro et code | Formulaire | VIS-11 | P-12 ; C-08 | v1 |
| C-02 | Mes visites | Liste | VIS-08 | C-08 ; P-16 | v1 |
| C-03 | Détail d'une visite | Lecture | VIS-08, VIS-12, NOT-04 | C-02 ; lien à jeton du SMS | v1 |
| C-04 | Reporter une visite | Formulaire | VIS-08, VIS-09, VIS-12 | C-03 | v1 |
| C-05 | Annuler une visite | Formulaire | VIS-08, VIS-12 | C-03 | v1 |
| C-06 | Mon profil | Lecture | ACC-06 | C-08 | v1 |
| C-07 | Modifier mon profil | Formulaire | ACC-06 | C-06 | v1 |
| C-08 | Menu de navigation | Système | PUB-01, PUB-11 | Bouton menu de chaque page P-* | MVP |

Contenu de C-08 : au MVP, Accueil, Louer, Acheter, Terrains, Contact, Pages légales ; en v1, + Se connecter / Mes visites / Mon profil.

### C.2 Espace propriétaire (`app.<domaine-dia>/proprietaire`)

| ID | Nom | Type | Exigences | Point d'entrée | Version |
|---|---|---|---|---|---|
| O-01 | Inscription sur invitation | Formulaire | PRO-01, ACC-07 | Lien SMS ou WhatsApp envoyé depuis B-51 | v2 |
| O-02 | Mes biens | Liste | PRO-04 | O-01 ; accueil de l'espace propriétaire | v2 |
| O-03 | Détail d'un de mes biens | Lecture | PRO-05 | O-02 | v2 |
| O-04 | Déposer un bien | Assistant | PRO-02 | O-02 | v3 |
| O-05 | Corriger un bien | Assistant | PRO-03 | O-03 ; SMS « correction demandée » | v3 |
| O-06 | Confirmer la disponibilité | Formulaire | PRO-06, BO-05 | O-03 ; SMS de rappel | v2 |

### C.3 Back-office (`app.<domaine-dia>/[agence]`)

| ID | Nom | Type | Exigences | Point d'entrée | Version |
|---|---|---|---|---|---|
| B-01 | Connexion membre | Formulaire | ACC-01 | URL `app.<domaine-dia>/connexion` | MVP |
| B-02 | Mot de passe oublié | Formulaire | ACC-02 | B-01 | MVP |
| B-03 | Nouveau mot de passe | Formulaire | ACC-02 | E-mail envoyé par B-02 | MVP |
| B-04 | Accepter une invitation | Formulaire | ACC-03, PLAT-04 | E-mail d'invitation (B-44 ou script) | MVP |
| B-05 | Premiers pas de l'agence | Vue | BO-15 | B-01 (première connexion du gestionnaire) ; B-06 | MVP |
| B-06 | Tableau de bord | Vue | BO-01, BO-17 | B-01 ; B-68 ; logo | MVP |
| B-07 | Mon profil | Lecture | ACC-05 | Menu utilisateur | MVP |
| B-08 | Modifier mon profil et mon mot de passe | Formulaire | ACC-05 | B-07 | MVP |
| B-09 | Centre de notifications | Liste | NOT-01, NOT-02 | Cloche de l'en-tête | MVP |
| B-10 | Liste des biens | Liste | BO-03 | Menu Biens | MVP |
| B-11 | Fiche d'un bien | Lecture | BO-03, BO-05, TRA-07 | B-10 ; B-06 ; B-15 | MVP |
| B-12 | Créer un bien | Assistant | BO-02 | B-10 (« Nouveau bien ») | MVP |
| B-13 | Modifier un bien | Assistant | BO-02, VIS-02 | B-11 | MVP |
| B-14 | Mettre en avant un bien | Formulaire | BO-04 | B-11 | MVP |
| B-15 | Biens à confirmer | Liste | BO-05 | Carte de B-06 ; B-09 ; e-mail | MVP |
| B-16 | Confirmer la disponibilité d'un bien | Formulaire | BO-05 | B-15 ; B-11 | MVP |
| B-17 | Biens déposés à valider | Liste | PRO-03 | Carte de B-06 ; menu Biens | v3 |
| B-18 | Examiner un bien déposé | Lecture | PRO-03 | B-17 | v3 |
| B-19 | Décider : publier, corriger ou refuser | Formulaire | PRO-03 | B-18 | v3 |
| B-20 | Liste des demandes | Liste | BO-07, PUB-07 | Menu Demandes ; B-06 | MVP |
| B-21 | Détail d'une demande | Lecture | BO-07, NOT-03 | B-20 ; B-09 ; e-mail | MVP |
| B-22 | Qualifier, refuser ou clore une demande | Formulaire | BO-07 | B-21 | MVP |
| B-23 | Liste des visites | Liste | BO-08 | Menu Visites ; B-06 | MVP |
| B-24 | Calendrier des visites | Vue | BO-24 | B-23 (bascule) | v1 |
| B-25 | Détail d'une visite | Lecture | BO-08, NOT-03 | B-23 ; B-06 ; B-31 ; B-09 | MVP |
| B-26 | Programmer une visite (créer, convertir, modifier date et agent) | Formulaire | BO-07, BO-08 | B-21 (« Convertir en visite ») ; B-31 ; B-25 | MVP |
| B-27 | Affecter un agent | Formulaire | BO-24 | B-25 | v1 |
| B-28 | Reporter une visite | Formulaire | BO-24, VIS-12 | B-25 | v1 |
| B-29 | Annuler une visite | Formulaire | BO-08 | B-25 | MVP |
| B-30 | Liste des contacts | Liste | BO-09 | Menu Contacts | MVP |
| B-31 | Fiche contact | Lecture | BO-09, VIS-06 | B-30 ; B-21 ; B-25 | MVP |
| B-32 | Ajouter ou modifier un contact | Formulaire | BO-09, TRA-06 | B-30 ; B-31 | MVP |
| B-33 | Changer l'étape ou ajouter une note | Formulaire | BO-09 | B-31 | MVP |
| B-34 | Liste des paiements | Liste | BO-10 | Menu Paiements ; B-06 | v1 |
| B-35 | Détail d'un paiement | Lecture | BO-10, VIS-05, VIS-13 | B-34 ; B-25 | v1 |
| B-36 | Marquer un remboursement | Formulaire | BO-10, VIS-12 | B-35 | v1 |
| B-37 | Types de biens | Liste | BO-06 | Menu Catalogue | MVP |
| B-38 | Créer ou modifier un type | Formulaire | BO-06 | B-37 | MVP |
| B-39 | Caractéristiques | Liste | BO-06 | Menu Catalogue | MVP |
| B-40 | Créer ou modifier une caractéristique | Formulaire | BO-06 | B-39 | MVP |
| B-41 | Quartiers | Liste | BO-19, PUB-02, PUB-05 | Menu Catalogue ; B-05 | MVP |
| B-42 | Créer ou modifier un quartier | Formulaire | BO-19 | B-41 | MVP |
| B-43 | Membres de l'équipe | Liste | BO-11 | Menu Équipe ; B-05 | MVP |
| B-44 | Inviter un membre | Formulaire | BO-11, ACC-03 | B-43 | MVP |
| B-45 | Modifier un membre (rôle, désactivation) | Formulaire | BO-11, ACC-04 | B-43 | MVP |
| B-46 | Rôles | Liste | BO-14 | B-43 (onglet) | v2 |
| B-47 | Créer ou modifier un rôle | Formulaire | BO-14 | B-46 | v2 |
| B-48 | Disponibilité des agents | Vue | VIS-14, VIS-09 | Menu Équipe | v1 |
| B-49 | Déclarer une absence | Formulaire | VIS-14 | B-48 | v1 |
| B-50 | Propriétaires | Liste | PRO-01, PRO-04 | Menu Propriétaires | v2 |
| B-51 | Inviter un propriétaire | Formulaire | PRO-01 | B-50 ; B-11 | v2 |
| B-52 | Fiche propriétaire | Lecture | PRO-01, PRO-04 | B-50 | v2 |
| B-53 | Identité et marque | Formulaire | BO-12, PUB-11 | Menu Paramètres ; B-05 | MVP |
| B-54 | Domaine du site (lecture seule au MVP) | Formulaire | BO-12, BO-22 | Menu Paramètres | MVP |
| B-55 | Mode de visite et frais par défaut | Formulaire | BO-12, VIS-10, VIS-02 | Menu Paramètres ; B-05 | MVP |
| B-56 | Textes légaux de l'agence | Formulaire | BO-12, PUB-15 | Menu Paramètres | MVP |
| B-57 | Créneaux et politique d'annulation | Formulaire | VIS-01, VIS-12 | Menu Paramètres | v1 |
| B-59 | Paiement FedaPay | Formulaire | VIS-03, VIS-07 | Menu Paramètres | v1 |
| B-60 | Préférences de notification | Formulaire | BO-16 | Menu Paramètres | v2 |
| B-61 | Modèles de messages | Liste | BO-16 | B-60 | v2 |
| B-62 | Modifier un modèle de message | Formulaire | BO-16 | B-61 | v2 |
| B-63 | Journal d'audit | Liste | BO-18 | Menu Journal | v1 |
| B-64 | Détail d'une entrée du journal | Lecture | BO-18 | B-63 | v1 |
| B-65 | Importer des biens | Formulaire | BO-21 | B-10 | v2 |
| B-66 | Anonymiser un contact | Formulaire | BO-20 | B-31 | MVP |
| B-67 | Statut d'une visite (effectuée, client absent) | Formulaire | BO-08 | B-25 | MVP |
| B-68 | Choisir une agence | Liste | BO-23 | B-01 (membre de 2 agences ou plus) ; menu utilisateur | MVP |

### C.4 Espace agent (`app.<domaine-dia>/[agence]/agent`, PWA)

| ID | Nom | Type | Exigences | Point d'entrée | Version |
|---|---|---|---|---|---|
| A-01 | Mes visites | Liste | AG-01 | Accueil de la PWA ; notification d'affectation | v1 |
| A-02 | Détail d'une visite | Lecture | AG-02 | A-01 | v1 |
| A-03 | Statut de la visite | Formulaire | AG-03 | A-02 | v1 |
| A-04 | Compte rendu de visite | Formulaire | AG-04, AG-05 | A-02 ; A-03 | v1 |
| A-05 | Notifications de l'agent | Liste | AG-06, NOT-02, NOT-05 | Cloche de A-01 | v1 |
| A-06 | Installer l'application | Lecture | AG-09 | A-01 | v1 |
| A-07 | Mes biens à confirmer | Liste | AG-08 | Menu agent | v2 |
| A-08 | Confirmer un bien | Formulaire | AG-08, BO-05 | A-07 | v2 |
| A-09 | Mes contacts à relancer | Liste | AG-07 | Menu agent | v2 |

### C.5 Console (`app.<domaine-dia>/console`) et pages système

| ID | Nom | Type | Exigences | Point d'entrée | Version |
|---|---|---|---|---|---|
| S-01 | Liste des agences | Liste | PLAT-02, PLAT-03 | URL `app.<domaine-dia>/console` | v2 |
| S-02 | État d'une agence | Lecture | PLAT-03 | S-01 | v2 |
| S-03 | Créer une agence | Formulaire | PLAT-01 | S-01 | v2 |
| S-04 | Modifier une agence | Formulaire | PLAT-01, BO-22 | S-02 | v2 |
| S-05 | Suspendre ou réactiver une agence | Formulaire | PLAT-02 | S-02 | v2 |
| S-06 | Réglages de la plateforme | Formulaire | PLAT-05 | S-01 | v2 |
| S-07 | Poids du classement | Formulaire | REC-01 | S-06 | v3 |
| E-01 | Page introuvable (404) | Système | TRA-01 | Adresse invalide ; bien masqué, archivé, loué ou vendu ; domaine inconnu | MVP |
| E-02 | Accès refusé (403) | Système | TRA-01 | Action sans droit | MVP |
| E-03 | Erreur serveur (500) | Système | TRA-01 | Panne | MVP |
| E-04 | Maintenance | Système | TRA-01 | `MAINTENANCE_MODE=1` | MVP |
| E-05 | Lien expiré ou invalide | Système | TRA-01, ACC-02, ACC-03, VIS-08 | Lien d'invitation ou de réinitialisation (MVP) ; lien de visite (v1) | MVP |
| E-06 | Site suspendu | Système | PLAT-02 | Site d'une agence `suspended` | v2 |
| E-07 | Hors-ligne | Système | AG-09 | Perte de réseau dans la PWA | v1 |

**Total : 120 écrans actifs.** MVP 59, v1 31, v2 23, v3 7.

Contrôles faits :
- 0 écran orphelin. Chaque point d'entrée existe dans la version de l'écran ou avant. Les écrans MVP n'ont que des entrées MVP : C-01 a été retiré des entrées de P-08, B-24 de celles de B-25, et B-26 ne passe plus par B-27.
- 0 exigence fonctionnelle sans écran.
- Les dépendances des écrans MVP sont toutes MVP. Les exigences v1 à v3 citées par un écran MVP (PUB-12, REC-01, REC-02, BO-17, BO-22) décrivent son évolution ultérieure, pas un prérequis.

---

## D. Glossaire unique

### D.1 Termes

| Terme FR (interface) | Nom technique | Définition | À ne pas employer |
|---|---|---|---|
| Agence | `agency` | Client de DIA. Données isolées par `agency_id`. | cliente, tenant |
| Domaine | `agency_domain` | Sous-domaine ou domaine propre d'une agence. Un seul est principal (`is_primary`). | `agency.domain` |
| Domaine applicatif | `NEXT_PUBLIC_APP_HOST` (`app.<domaine-dia>`) | Héberge le back-office, l'espace agent, la console et l'espace propriétaire. | /admin |
| Réglages d'agence | `agency_settings` | Mode de visite, frais, photos, délais. | |
| Membre | `membership` | Utilisateur rattaché à une agence avec un rôle. | employé, staff |
| Rôle | `role` (`key` : `manager`, `secretary`, `agent`) | Ensemble de permissions. | |
| Gestionnaire | rôle `manager` | Tous les droits de son agence. | admin, directeur |
| Secrétariat | rôle `secretary` | Traite les demandes, programme les visites. | secrétaire |
| Agent | rôle `agent` | Effectue les visites. | agent de terrain |
| Agent du bien | `property.agent_id` | Membre responsable d'un bien (facultatif). | responsable |
| Agent assignable | permission `visit.be_assigned` | Membre qui peut recevoir des visites et compte dans la capacité. | |
| Permission / portée | `permission.key` / `permission_scope` (`own`, `all`) | Droit fin, avec sa portée « siennes » ou « toutes ». | |
| Propriétaire | `property_owner` (v2) | Personne qui confie un bien à l'agence. Ce n'est pas un rôle. | bailleur, mandant |
| Super-admin | `platform_admin` (v2) | Équipe DIA. | admin |
| Visiteur | `profile` sans `membership` (v1) ; aucun compte au MVP | Personne qui consulte le site public. | client, internaute |
| Contact | `contact` | Fiche unique par `(agency_id, phone_e164)`. | client, prospect, lead |
| Historique du contact | `contact_event` + demandes + visites | Fil chronologique de la fiche. | journal |
| Demande | `inquiry` | Message d'un contact sur un bien. | requête, lead |
| Demande d'information | `inquiry.kind = information` | | |
| Demande de visite | `inquiry.kind = visit_request` | Visite souhaitée sans créneau. | réservation |
| Visite | `visit` | Rendez-vous sur un bien à une date et une heure. | rendez-vous |
| Réservation | `visit.booked_by = visitor` (v1) | Visite prise par le visiteur sur un créneau. | |
| Créneau | calculé depuis `visit_slot_rule` (v1) | Plage proposée à la réservation. | disponibilité |
| Mode de visite | `agency_settings.visit_booking_mode` | `contact_only` / `on_request` / `slots`. | |
| Frais de visite | `default_visit_fee`, `property.visit_fee`, `visit.fee_amount` | Montant en FCFA (0 = gratuite). | |
| Compte rendu | `visit_report` (v1) | Retour de l'agent après la visite. | rapport |
| Absence | `member_absence` (v1) | Indisponibilité déclarée d'un membre. | |
| Paiement | `payment` (v1) | Transaction FedaPay d'une visite. | |
| Bien | `property` | Objet à louer ou à vendre. | annonce, logement |
| Référence | `property.reference` (ex. `IMM-0042`) | Code court du bien, unique par agence. | numéro, id |
| Type de bien | `property_type` | Appartement, villa, terrain… | catégorie |
| Caractéristique | `feature` | Attribut typé d'un bien. | équipement, option |
| Ville | `city` | Référentiel de la plateforme. | |
| Quartier | `neighborhood` | Quartier d'une ville, propre à l'agence. | zone, secteur |
| Point de repère | `property.landmark_text` | Indication publique (« près du marché d'Agoè »). | |
| Localisation privée | `property_private_location` | Adresse et GPS exacts. | |
| Mise en avant | `property.featured_until` | Bien placé en tête jusqu'à une date. | sponsorisé, boost |
| Confirmation de disponibilité | `property.availability_confirmed_at` | Dernière date de confirmation. | |
| Masqué | calcul `is_hidden` (non stocké) | Publié, mais non confirmé depuis plus de 45 jours. | statut masqué |
| Journal d'audit | `audit_log` | Trace des actions sensibles. | historique |
| Notification | `notification` | Message à un destinataire sur un canal. | |
| Statistiques | `property_daily_stats` | Compteurs journaliers sans cookie. | suivi |
| Événement de suivi | `event` (v3) | Suivi par session, après consentement. | |
| Textes légaux | `agency_legal_text` | Mentions, confidentialité, conditions. | |
| Plateforme centrale | — (v3) | Marketplace multi-agences. | phase 2 |

### D.2 Enums

Toutes les valeurs, y compris celles des versions suivantes (ex. `pending_payment`, `slots`, `pending_review`), sont créées dès la migration MVP ; le code MVP ne les utilise pas. La colonne « Version » dit quand une valeur entre en usage.

| Enum | Valeurs (FR → technique) | Version |
|---|---|---|
| `agency_status` | active → `active` ; suspendue → `suspended` | MVP |
| `domain_kind` | sous-domaine → `subdomain` ; domaine propre → `custom` | MVP |
| `domain_status` | en attente → `pending` ; actif → `active` ; erreur → `error` | v2 |
| `visit_booking_mode` | contact seul → `contact_only` ; visite gratuite sur demande → `on_request` ; visite sur créneaux → `slots` (v1) | MVP |
| `late_policy` | frais conservés → `keep` ; remboursés → `refund` | v1 |
| `permission_scope` | siennes → `own` ; toutes → `all` | MVP |
| `invitation_kind` | membre → `member` ; propriétaire → `owner` (v2) | MVP |
| `transaction_type` | location → `rent` ; vente → `sale` | MVP |
| `price_period` | par mois → `month` ; par an → `year` ; prix unique → `once` | MVP |
| `commission_kind` | aucune → `none` ; en mois → `months` ; en % → `percent` ; montant → `amount` | MVP |
| `property_status` | brouillon → `draft` ; publié → `published` ; réservé → `reserved` ; loué → `rented` ; vendu → `sold` ; archivé → `archived` ; en validation → `pending_review` (v3) ; correction demandée → `changes_requested` (v3) ; refusé → `rejected` (v3) | MVP / v3 |
| `feature_value_type` | oui/non → `bool` ; nombre → `number` ; texte → `text` | MVP |
| `feature_category` | intérieur → `interior` ; extérieur → `exterior` ; sécurité → `security` ; documents → `documents` | MVP |
| `inquiry_kind` | information → `information` ; demande de visite → `visit_request` | MVP |
| `inquiry_status` | nouvelle → `new` ; qualifiée → `qualified` ; convertie → `converted` ; refusée → `refused` ; close → `closed` | MVP |
| `inquiry_source` | site → `web_form` ; téléphone → `phone` ; en agence → `walk_in` ; WhatsApp → `whatsapp` | MVP |
| `day_period` | matin → `morning` ; après-midi → `afternoon` ; indifférent → `any` | MVP |
| `contact_stage` | nouveau → `new` ; visite programmée → `visit_scheduled` ; visité → `visited` ; en négociation → `negotiating` ; conclu → `won` ; perdu → `lost` | MVP |
| `consent_source` | formulaire web → `web_form` ; oral → `oral` ; compte → `account` | MVP |
| `contact_event_type` | note → `note` ; changement de nom → `name_change` ; changement d'étape → `stage_change` ; anonymisation → `anonymized` | MVP |
| `visit_status` | affectée → `assigned` ; à réaffecter → `to_reassign` ; effectuée → `done` ; client absent → `no_show` ; annulée → `cancelled` (MVP) ; en attente de paiement → `pending_payment` ; confirmée → `confirmed` ; expirée → `expired` (v1) | MVP / v1 |
| `visit_booked_by` | membre → `member` ; visiteur → `visitor` (v1) | MVP |
| `cancelled_by` | visiteur → `visitor` ; agence → `agency` ; système → `system` | MVP |
| `cancel_reason` | demande du visiteur → `visitor_request` ; visiteur en retard → `visitor_late` ; agence → `agency` ; agent absent → `agent_absent` ; bien indisponible → `property_unavailable` ; paiement expiré → `payment_expired` ; autre → `other` | MVP (sauf `visitor_late`, `payment_expired` : v1) |
| `payment_status` | en attente → `pending` ; payé → `paid` ; échoué → `failed` ; expiré → `expired` ; à rembourser → `refund_due` ; remboursé → `refunded` | v1 |
| `payment_mode` | bac à sable → `sandbox` ; réel → `live` | v1 |
| `report_interest` | fort → `high` ; moyen → `medium` ; faible → `low` | v1 |
| `report_objection` | prix → `price` ; état → `condition` ; emplacement → `location` ; conditions → `terms` ; autre → `other` | v1 |
| `report_next_step` | 2e visite → `second_visit` ; négociation → `negotiation` ; dossier → `application` ; abandon → `abandon` | v1 |
| `notification_channel` | in-app → `in_app` ; e-mail → `email` ; SMS → `sms` (v1) ; web → `web_push` (v2) | MVP |
| `notification_status` | en file → `queued` ; envoyée → `sent` ; échec → `failed` | MVP |
| `legal_text_kind` | mentions légales → `legal_notice` ; confidentialité → `privacy` ; conditions → `terms` | MVP |
| `stat_kind` | vue → `view` ; demande → `inquiry` ; clic WhatsApp → `whatsapp_click` | MVP |

### D.3 Clés de permission

`property.read`, `property.create`, `property.update`, `property.publish`, `property.archive`, `property.feature`, `property.confirm`, `property.exact_address`, `property.review` (v3), `property.import` (v2), `catalog.manage`, `inquiry.read`, `inquiry.process`, `visit.read`, `visit.create`, `visit.assign`, `visit.cancel`, `visit.update_status`, `visit.be_assigned`, `visit.reschedule` (v1), `visit.report` (v1), `absence.manage` (v1), `contact.read`, `contact.create`, `contact.update`, `contact.delete`, `payment.read` (v1), `payment.mark_refunded` (v1), `owner.manage` (v2), `team.manage`, `role.manage` (v2), `settings.manage`, `notification_settings.manage` (v2), `audit.read` (v1).

### D.4 Fonctions SQL et schémas

| Nom | Rôle | Version |
|---|---|---|
| `private.is_member(agency_id)` | Vrai si `auth.uid()` a une `membership` active dans cette agence. | MVP |
| `private.has_perm(agency_id, perm)` | Renvoie `'all'`, `'own'` ou `NULL` en lisant `membership` (active) et `role_permission`. | MVP |
| `private.my_member_id(agency_id)` | Id de la `membership` active de l'utilisateur. | MVP |
| `private.is_platform_admin()` | Lit `platform_admin`. | v2 |
| `private.is_owner_of(property_id)` | Lit `property.owner_id` → `property_owner.user_id`. | v2 |
| `private.get_fedapay_secret(agency_id, kind)` | Lit Vault. Exécutable seulement par le rôle serveur. | v1 |
| schéma `public_api` | Fonctions `SECURITY DEFINER`, `search_path = ''`, seules accessibles au rôle `anon` (voir E.9). | MVP |

---

## E. Schéma de données

Règles communes :
- `id uuid` PK (`gen_random_uuid()`) ; `created_at`, `updated_at timestamptz` partout.
- Toute table métier a `agency_id uuid NOT NULL` (sauf mention) et RLS activée.
- Montants en `integer` FCFA, `>= 0`. Numéros en `text` E.164 (CHECK `^\+[1-9][0-9]{7,14}$`). Dates et heures en `timestamptz` UTC.
- Aucun `GRANT` à `anon` sur une table. Pas de vue dans `public` sans `security_invoker = true`.
- Notation RLS : « R » = lecture, « W » = écriture. `perm(x)` = `private.has_perm(agency_id, 'x')` ; `own` est défini en G.3.

### E.1 Plateforme et identité

| Table | Colonnes clés (type) | Contraintes | Version | Accès |
|---|---|---|---|---|
| `agency` (sans `agency_id`) | `name text`, `slug text`, `ref_prefix char(3)`, `next_property_number int` (défaut 1), `status agency_status` (défaut `active`), `logo_path text`, `primary_color text`, `secondary_color text`, `phone_e164`, `whatsapp_e164`, `email text`, `address_text`, `opening_hours text`, `city_id uuid` | `slug` et `ref_prefix` UNIQUE ; `ref_prefix` `^[A-Z]{3}$` ; couleurs `^#[0-9A-F]{6}$` | MVP | R : `is_member(id)`. W : `perm(settings.manage)` sauf `status`, `slug` et `ref_prefix` (script, puis console v2). Public : `public_api.get_agency_by_host`. |
| `agency_domain` | `hostname text`, `kind domain_kind`, `is_primary bool`, `verified_at`, `status domain_status` (v2) | `hostname` UNIQUE, en minuscules ; un seul `is_primary` par agence (index unique partiel) | MVP | R : `is_member`. W : script (MVP), console et API (v2). |
| `agency_settings` (PK `agency_id`) | `timezone text` (`Africa/Lome`), `visit_booking_mode` (`on_request`), `default_visit_fee int` (0), `min_photos int` (3, CHECK 1–10), `max_featured int` (6, CHECK 0–20), `response_delay_hours int` (24), `visit_duration_min int` (60, CHECK 15–240) | `slots` refusé tant que `agency_payment_config` n'est pas actif ou que la v1 n'est pas livrée (CHECK applicatif + trigger) | MVP | R : `is_member`. W : `perm(settings.manage)`. |
| colonnes v1 de `agency_settings` | `cancel_deadline_hours int` (24, CHECK 0–168), `late_policy` (`keep`), `min_notice_hours int` (2), `booking_horizon_days int` (14) | — | v1 | idem |
| `agency_legal_text` | `kind legal_text_kind`, `body text` (≤ 20 000), `published_at` | UNIQUE (`agency_id`, `kind`) | MVP | R : public via `public_api.get_legal_text`. W : `perm(settings.manage)`. |
| `profile` (PK `user_id` = `auth.users.id`, sans `agency_id`) | `full_name text`, `phone_e164`, `email text` | — | MVP | R/W : `user_id = auth.uid()`. R aussi par les membres d'une agence commune (nom seulement). |
| `role` | `agency_id uuid NULL` (NULL = rôle système), `key text` (`manager`, `secretary`, `agent` pour le système), `name text`, `is_system bool`, `copied_from_role_id` (v2) | UNIQUE (`agency_id`, `name`) ; rôle système non modifiable (trigger) | MVP | R : rôles système pour tous les authentifiés ; rôles d'agence si `is_member`. W : `perm(role.manage)` (v2). |
| `permission` (sans `agency_id`) | `key text` PK, `supports_own bool`, `version text` | seed | MVP | R : authentifiés. |
| `role_permission` | `role_id`, `permission_key`, `scope permission_scope` | PK (`role_id`, `permission_key`) ; `own` seulement si `supports_own` | MVP | R : comme `role`. W : `perm(role.manage)` (v2). |
| `membership` | `user_id`, `role_id`, `is_active bool`, `deactivated_at`, `deactivated_by_user_id` | UNIQUE (`agency_id`, `user_id`) ; index (`user_id`, `agency_id`) | MVP | R : `is_member`. W : `perm(team.manage)` ; on ne peut ni désactiver le dernier `manager` actif, ni se désactiver soi-même. |
| `invitation` | `kind invitation_kind`, `email text`, `phone_e164` (v2), `role_id`, `owner_id` (v2), `token_hash text`, `invited_by_user_id`, `expires_at` (+7 j), `accepted_at`, `revoked_at` | `token_hash` UNIQUE ; `member` ⇒ `email` et `role_id` ; `owner` ⇒ `phone_e164` et `owner_id` | MVP | R/W : `perm(team.manage)` (membre), `perm(owner.manage)` (propriétaire, v2). Acceptation par une route serveur. |
| `member_absence` | `membership_id`, `starts_at`, `ends_at`, `reason text` | `ends_at > starts_at` | v1 | R : `perm(visit.assign)` ou soi. W : `perm(absence.manage)` (`own` = soi). |
| `audit_log` (`agency_id` NULL pour la plateforme) | `actor_user_id`, `action text`, `target_table text`, `target_id uuid`, `before jsonb`, `after jsonb` | insertion seule (aucun UPDATE ni DELETE) | MVP (écriture) ; v1 (lecture) | W : fonction `private.audit(...)` appelée par les triggers et le serveur. R : `perm(audit.read)` (v1). |
| `platform_admin` | `user_id` PK | — | v2 | R : soi. Aucune écriture par l'API. |
| `platform_setting` | `key text` PK, `value jsonb` | — | v2 | R/W : `is_platform_admin()`. |
| `rate_limit` (sans `agency_id`) | `key text` (numéro ou IP hachés SHA-256 avec sel), `window_start timestamptz`, `count int` | PK (`key`, `window_start`) ; purge chaque jour à 03:00 (lignes de plus de 24 h) | MVP | Aucune politique : écrite seulement par `public_api`. |

### E.2 Référentiels

| Table | Colonnes clés | Contraintes | Version | Accès |
|---|---|---|---|---|
| `city` (sans `agency_id`) | `name`, `slug`, `country char(2)` (`TG`) | UNIQUE (`country`, `slug`) | MVP | R : public. W : migrations. |
| `neighborhood` | `city_id`, `name`, `slug`, `base_key text NULL`, `is_active bool` | UNIQUE (`agency_id`, `city_id`, `slug`) ; pas de DELETE si un bien l'utilise | MVP | R : public (actifs) ; W : `perm(catalog.manage)`. |
| `property_type` | `name`, `icon text`, `position int`, `base_key`, `is_active` | UNIQUE (`agency_id`, `name`) | MVP | idem |
| `feature` | `name`, `icon`, `value_type feature_value_type`, `unit text`, `category feature_category`, `is_filterable bool`, `position`, `base_key`, `is_active` | UNIQUE (`agency_id`, `name`) | MVP | idem |
| `property_type_feature` | `property_type_id`, `feature_id`, `position`, `is_required bool` | PK (`property_type_id`, `feature_id`) | MVP | idem |

### E.3 Biens

| Table | Colonnes clés | Contraintes | Version | Accès |
|---|---|---|---|---|
| `property` | `reference text`, `slug text`, `property_type_id`, `transaction transaction_type`, `title text` (≤ 120), `description text` (≤ 5 000), `price int NULL`, `period price_period`, `price_monthly_equiv int` (générée : `year` → ÷ 12), `advance_months smallint`, `deposit_months smallint`, `commission_kind`, `commission_value numeric(10,2)`, `commission_note text`, `visit_fee int NULL` (NULL = défaut), `status property_status` (`draft`), `city_id`, `neighborhood_id`, `landmark_text text` (≤ 120), `agent_id uuid NULL` → `membership` (défaut : auteur), `featured_until date NULL`, `published_at`, `availability_confirmed_at`, `freshness_notified_at`, `hidden_notified_at`, `created_by_user_id`, `archived_at` | UNIQUE (`agency_id`, `reference`) ; `sale` ⇒ `period = once`, avance et caution NULL ; `rent` ⇒ `period ∈ {month, year}` ; publication : voir F.1 | MVP | R : `perm(property.read)`. W : `perm(property.create/update)` ; changements de statut par des actions serveur qui vérifient `property.publish` ou `property.archive`. Public : `public_api` (colonnes publiques, biens visibles). |
| colonnes v1 de `property` | `public_lat numeric(9,6)`, `public_lng numeric(9,6)`, `public_radius_m int` (300) | calculées une seule fois à l'enregistrement du point exact | v1 | idem |
| colonnes v2/v3 de `property` | `owner_id uuid NULL` → `property_owner` (v2) ; `review_note text` (v3) | — | v2/v3 | propriétaire : R via `is_owner_of` |
| `property_private_location` (PK `property_id`) | `agency_id`, `address_text text`, `access_notes text`, `exact_lat`, `exact_lng` (v1) | — | MVP | R/W : `perm(property.exact_address)` (`own` : G.3). v2 : propriétaire du bien en lecture. Jamais dans `public_api`. |
| `property_feature` | `property_id`, `feature_id`, `value_bool`, `value_number numeric`, `value_text text` | PK (`property_id`, `feature_id`) ; une seule valeur, conforme à `feature.value_type` | MVP | comme `property` |
| `property_media` | `property_id`, `storage_path text`, `variants jsonb` (`{"list":…,"detail":…,"og":…}`), `width int`, `height int`, `position int`, `is_cover bool` | une seule couverture par bien (index unique partiel) ; 30 au plus par bien (trigger) | MVP | R : `perm(property.read)` ; public via `public_api`. W : `perm(property.update)`. |
| `property_owner` | `user_id NULL` (rempli à l'acceptation), `full_name`, `phone_e164`, `notes` | UNIQUE (`agency_id`, `phone_e164`) | v2 | R/W : `perm(owner.manage)` ; soi en lecture. |
| `property_daily_stats` | `property_id`, `day date`, `views int`, `inquiries int`, `whatsapp_clicks int` | PK (`property_id`, `day`) | MVP | W : `public_api.track` et trigger sur `inquiry`. R : `perm(property.read)` ; v2 : propriétaire via `owner_property_stats`. |
| `event` | `property_id`, `type text`, `session_id text`, `created_at` | — | v3 | W : `public_api` après consentement. |

Storage :
- bucket `property-media`, public, chemin `{agency_id}/{property_id}/{uuid}-{list|detail|og}.{webp|jpg}` ; insertion autorisée si `perm(property.update)` sur le 1er segment du chemin.
- bucket `agency-assets`, public, chemin `{agency_id}/logo-{uuid}.{webp|png}`, réservé à `settings.manage`.
- Les fichiers sont supprimés 30 jours après l'archivage du bien (tâche quotidienne à 03:30).

### E.4 Contacts et demandes

| Table | Colonnes clés | Contraintes | Version | Accès |
|---|---|---|---|---|
| `contact` | `full_name text`, `phone_e164 NULL` (NULL après anonymisation), `email`, `consent_at`, `consent_source`, `stage contact_stage` (`new`), `user_id NULL` (v1), `assigned_member_id NULL` (v2), `next_follow_up_at` (v2), `deleted_at` | UNIQUE (`agency_id`, `phone_e164`) WHERE `deleted_at IS NULL` | MVP | R : `perm(contact.read)` (`own` : G.3). W : `perm(contact.create/update)` ; anonymisation : `perm(contact.delete)`. v1 : visiteur R si `user_id = auth.uid()`. |
| `contact_event` | `contact_id`, `type contact_event_type`, `data jsonb`, `author_user_id` | insertion seule | MVP | R : comme `contact`. W : `perm(contact.update)` (notes) ; triggers. |
| `inquiry` | `contact_id`, `property_id NOT NULL`, `kind inquiry_kind`, `submitted_name text`, `message text` (≤ 1 000), `preferred_date date`, `preferred_period day_period`, `source inquiry_source`, `status inquiry_status` (`new`), `handled_at`, `handled_by_user_id`, `refusal_reason text`, `visit_id NULL` | `visit_request` ⇒ `preferred_date` NOT NULL ; `refused` ⇒ `refusal_reason` NOT NULL ; `converted` ⇒ `visit_id` NOT NULL | MVP | R : `perm(inquiry.read)` (`own` : G.3). W : `perm(inquiry.process)`. Création anonyme : `public_api.submit_inquiry` seulement. |

### E.5 Visites

| Table | Colonnes clés | Contraintes | Version | Accès |
|---|---|---|---|---|
| `visit` | `property_id`, `contact_id`, `inquiry_id NULL`, `starts_at NOT NULL`, `ends_at NOT NULL` (= `starts_at` + `visit_duration_min`), `status visit_status`, `agent_id NULL` → `membership`, `booked_by visit_booked_by`, `cancelled_at`, `cancelled_by`, `cancel_reason`, `cancel_note`, `created_by_user_id` | `assigned` ⇒ `agent_id` NOT NULL ; `cancelled` ⇒ `cancel_reason` NOT NULL ; exclusion GiST : pas 2 visites actives qui se chevauchent pour le même `agent_id` | MVP | R : `perm(visit.read)` (`own` : `agent_id` = moi). W : actions serveur qui vérifient `visit.create`, `visit.assign`, `visit.cancel`, `visit.update_status`. |
| colonnes v1 de `visit` | `fee_amount int`, `cancel_deadline_hours int`, `late_policy`, `hold_expires_at`, `reschedule_count smallint` (≤ 1), `manage_token_hash text`, `manage_token_expires_at` (= `ends_at` + 7 j), `reminder_sent_at` | exclusion GiST : pas 2 visites actives qui se chevauchent sur le même `property_id` ; `manage_token_hash` UNIQUE | v1 | + visiteur R via `contact.user_id = auth.uid()` ; jeton : `public_api.get_visit_by_token`. Réservation : `public_api.book_visit` seulement. |
| `visit_history` | `visit_id`, `from_status`, `to_status`, `old_starts_at`, `new_starts_at`, `actor_user_id`, `reason` | insertion seule | v1 | R : comme `visit`. |
| `visit_slot_rule` | `weekday smallint` (0 = lundi … 6), `opens_at time`, `closes_at time` | `closes_at > opens_at` | v1 | R : `is_member` ; public via `get_available_slots`. W : `perm(settings.manage)`. |
| `slot_exception` | `date date`, `is_closed bool`, `opens_at`, `closes_at` | UNIQUE (`agency_id`, `date`) | v1 | idem |
| `visit_report` | `visit_id`, `interest report_interest`, `objections report_objection[]`, `objection_other text`, `next_step report_next_step`, `note text` (≤ 1 000), `author_member_id` | UNIQUE (`visit_id`) ; seulement si `visit.status = done` | v1 | R : `perm(visit.read)`. W : `perm(visit.report)` (`own`). |

« Actives » = `pending_payment` (avec `hold_expires_at > now()`), `confirmed`, `assigned`, `to_reassign`.

### E.6 Paiements (v1)

| Table | Colonnes clés | Contraintes | Accès |
|---|---|---|---|
| `agency_payment_config` (PK `agency_id`) | `provider text` (`fedapay`), `mode payment_mode`, `public_key text`, `secret_key_last4 char(4)`, `webhook_secret_set bool`, `enabled_at`, `last_webhook_at` | Les secrets sont dans Vault : `fedapay:<agency_id>:<secret_key\|webhook_secret>:<mode>` | R : `perm(settings.manage)` (sans secret). W : action serveur (écriture seule des secrets). |
| `payment` | `visit_id`, `provider`, `provider_txn_id text`, `amount int`, `currency char(3)` (`XOF`), `status payment_status`, `paid_at`, `refund_due_at`, `refunded_at`, `refunded_by_user_id`, `refund_reference text`, `refund_note`, `last_checked_at` | `provider_txn_id` UNIQUE ; au plus 1 `paid` par visite (index unique partiel) ; `refunded` ⇒ `refund_reference` NOT NULL | R : `perm(payment.read)` ; visiteur R via sa visite. W : routes webhook et jobs ; `perm(payment.mark_refunded)`. |
| `payment_webhook_event` | `provider_event_id text`, `payload jsonb`, `processed_at` | `provider_event_id` UNIQUE | Aucune politique (rôle serveur). |

### E.7 Notifications

| Table | Colonnes clés | Contraintes | Version | Accès |
|---|---|---|---|---|
| `notification` | `recipient_user_id NULL`, `recipient_phone NULL` (v1), `recipient_email NULL`, `event_type text`, `channel notification_channel`, `payload jsonb`, `status notification_status`, `attempts smallint`, `last_error text`, `next_attempt_at`, `sent_at`, `read_at` | un destinataire au moins ; 5 essais au plus | MVP | R + mise à jour de `read_at` : `recipient_user_id = auth.uid()`. Écriture : `private.notify(...)`. |
| `notification_preference` | `event_type`, `channel`, `enabled bool` | UNIQUE (`agency_id`, `event_type`, `channel`) | v2 | `perm(notification_settings.manage)` |
| `message_template` | `key text`, `channel`, `body text` | UNIQUE (`agency_id`, `key`, `channel`) | v2 | idem |
| `push_subscription` (sans `agency_id`) | `user_id`, `endpoint text` UNIQUE, `p256dh`, `auth` | — | v2 | soi |

### E.8 Comptes et totaux

Tables par version :
- **MVP (27)** : `agency`, `agency_domain`, `agency_settings`, `agency_legal_text`, `profile`, `role`, `permission`, `role_permission`, `membership`, `invitation`, `audit_log`, `rate_limit`, `city`, `neighborhood`, `property_type`, `feature`, `property_type_feature`, `property`, `property_private_location`, `property_feature`, `property_media`, `property_daily_stats`, `contact`, `contact_event`, `inquiry`, `visit`, `notification`.
- **v1 (+8)** : `member_absence`, `visit_history`, `visit_slot_rule`, `slot_exception`, `visit_report`, `agency_payment_config`, `payment`, `payment_webhook_event`.
- **v2 (+6)** : `platform_admin`, `platform_setting`, `property_owner`, `notification_preference`, `message_template`, `push_subscription`.
- **v3 (+1)** : `event`.

Décompte exact : 27 tables MVP, 35 en v1, 41 en v2, 42 en v3.

### E.9 Schéma `public_api` (accès anonyme et visiteur)

Toutes ces fonctions prennent `p_agency uuid`. Elles ne renvoient que des colonnes publiques de biens visibles (F.1) d'une agence `active`.

| Fonction | Version |
|---|---|
| `get_agency_by_host(p_host)` → id, nom, marque, coordonnées, mode de visite, frais par défaut, `response_delay_hours` | MVP |
| `search_properties(p_agency, p_filters jsonb, p_sort, p_page)` | MVP |
| `get_property(p_agency, p_reference)` | MVP |
| `get_similar_properties(p_agency, p_property_id)` | MVP |
| `get_home_sections(p_agency)` | MVP |
| `get_search_facets(p_agency)` (types, villes, quartiers actifs, caractéristiques filtrables) | MVP |
| `get_legal_text(p_agency, p_kind)` | MVP |
| `submit_inquiry(p_agency, p_property_id, p_kind, p_name, p_phone, p_email, p_message, p_preferred_date, p_preferred_period, p_ip_hash)` : vérifie la limite, fait l'upsert du contact, crée l'`inquiry`, compte la demande et met les notifications en file | MVP |
| `track(p_agency, p_property_id, p_kind stat_kind, p_ip_hash)` (au plus 1 vue par IP, par bien et par heure) | MVP |
| `get_available_slots(p_agency, p_property_id, p_from, p_to)` | v1 |
| `book_visit(...)` (rôle `authenticated`, ADR-16) ; `get_visit_by_token(p_token)` ; `cancel_visit_by_token` ; `reschedule_visit_by_token` | v1 |
| `owner_property_stats(p_property_id)` (rôle `authenticated`, propriétaire) | v2 |

`submit_inquiry` et `track` ne sont appelées que par des Server Actions, après la vérification Turnstile (`submit_inquiry`). Elles sont exécutables par le rôle serveur seulement.

---

## F. Machines à états

Notation : `a → b` [qui déclenche] {version}. (T) = état terminal.

### F.1 Bien (`property.status`)

| Transition | Déclencheur | Version |
|---|---|---|
| (création) → `draft` | `property.create` | MVP |
| `draft` → `published` | `property.publish`, si : `price` non NULL, au moins `min_photos` photos, une couverture, un type, une transaction, une ville, un quartier. Fixe `published_at` et `availability_confirmed_at` à `now()`. | MVP |
| `published` → `reserved` → `published` | `property.update` | MVP |
| `published` \| `reserved` → `rented` (si `rent`) \| `sold` (si `sale`) | `property.update` → déclenche H.9 | MVP |
| `published` \| `reserved` → `draft` (dépublier) | `property.publish` → déclenche H.9 | MVP |
| tout sauf `archived` → `archived` | `property.archive` → déclenche H.9 ; fixe `archived_at` | MVP |
| `archived` → `draft` | `property.archive` | MVP |
| `rented` \| `sold` → `published` | `property.publish` (bien de nouveau libre ; fixe `availability_confirmed_at = now()`) | MVP |
| (dépôt propriétaire) → `pending_review` | propriétaire | v3 |
| `pending_review` → `published` \| `changes_requested` \| `rejected` (T) | `property.review` (motif obligatoire pour les deux derniers) | v3 |
| `changes_requested` → `pending_review` | propriétaire | v3 |

Calculs :
- Visibilité publique (`is_visible`) : `status ∈ {published, reserved}` ET `availability_confirmed_at ≥ now() − 45 j` ET `agency.status = active`.
- `is_hidden` : `status ∈ {published, reserved}` ET `availability_confirmed_at < now() − 45 j`.
- `is_stale` : `availability_confirmed_at < now() − 30 j`.
- Confirmer (`property.confirm`) : `availability_confirmed_at = now()`, `freshness_notified_at = NULL`, `hidden_notified_at = NULL`. Autorisé sur `published` et `reserved`, même masqué.
- `reserved` : visible avec le badge « Réservé », sans action de visite (PUB-13). Aucune nouvelle demande de visite ni réservation. Les visites existantes sont gardées.

### F.2 Demande (`inquiry.status`)

| Transition | Déclencheur | Version |
|---|---|---|
| (création) → `new` | `submit_inquiry` ; membre (`source` ≠ `web_form`) | MVP |
| `new` → `qualified` | `inquiry.process` | MVP |
| `new` \| `qualified` → `refused` (T) | `inquiry.process`, motif obligatoire | MVP |
| `new` \| `qualified` → `closed` (T) | `inquiry.process` (réponse donnée, sans visite) | MVP |
| `new` \| `qualified` → `converted` (T) | `visit.create` via B-26 ; `visit_id` rempli | MVP |

`handled_at` et `handled_by_user_id` sont fixés au premier passage hors de `new`. Ils servent à la métrique « traitées en moins de 24 h ».

### F.3 Visite (`visit.status`)

| Transition | Déclencheur | Version |
|---|---|---|
| (B-26) → `assigned` | `visit.create` + `visit.assign` ; date, heure et agent obligatoires (`booked_by = member`) | MVP |
| `assigned` → `to_reassign` | système : membre désactivé (MVP) ; absence qui chevauche (v1) | MVP / v1 |
| `to_reassign` \| `assigned` → `assigned` (autre agent ou autre date) | B-26 en modification (MVP) ; B-27 et B-28 (v1) | MVP |
| `assigned` → `done` \| `no_show` (T) | `visit.update_status`, seulement après `starts_at` (B-67 ; A-03 en v1) | MVP |
| tout état non terminal → `cancelled` (T) | `visit.cancel` (B-29) ; système (H.9) ; visiteur (C-05, v1). `cancel_reason` obligatoire | MVP |
| (réservation, frais > 0) → `pending_payment` | `book_visit` ; `hold_expires_at = now() + 30 min` | v1 |
| (réservation, frais = 0 ; ou B-26 après la v1 sans agent) → `confirmed` | `book_visit` ; membre | v1 |
| `pending_payment` → `confirmed` | webhook `transaction.approved` vérifié, ou réconciliation | v1 |
| `pending_payment` → `expired` (T sauf VIS-13) | job toutes les minutes après `hold_expires_at` ; webhook declined/canceled | v1 |
| `expired` → `confirmed` | paiement tardif ET créneau encore libre (VIS-13) | v1 |
| `confirmed` → `assigned` | `visit.assign` (B-27) | v1 |
| report (état inchangé ; `starts_at` modifié ; `visit_history`) | visiteur (C-04 : `reschedule_count` +1, au plus 1, avant le délai) ; agence (B-28, non compté) | v1 |

### F.4 Paiement (`payment.status`, v1)

| Transition | Déclencheur |
|---|---|
| (création à la réservation) → `pending` | `book_visit` |
| `pending` → `paid` | webhook vérifié + relecture de la transaction par l'API FedaPay (montant et référence) ; réconciliation toutes les 15 min |
| `pending` → `failed` (T) | webhook declined/canceled |
| `pending` → `expired` (T) | 30 min sans paiement (en même temps que la visite) |
| `paid` → `refund_due` | annulation qui donne droit au remboursement (H.2) ; paiement tardif sans créneau libre (VIS-13) ; bien indisponible (H.9) |
| `refund_due` → `refunded` (T) | `payment.mark_refunded` (B-36), référence obligatoire |

Un paiement reçu sur une transaction `expired` passe `paid`, puis applique VIS-13.

### F.5 Contact (`contact.stage`)

| Transition | Déclencheur | Version |
|---|---|---|
| (création) → `new` | `submit_inquiry`, B-32, première réservation | MVP |
| `new` \| `lost` → `visit_scheduled` | une visite passe `assigned` ou `confirmed` | MVP |
| `visit_scheduled` → `visited` | une visite passe `done` | MVP |
| `visit_scheduled` → `new` | toutes ses visites actives sont annulées, expirées ou `no_show` | MVP |
| `visited` → `negotiating` | compte rendu `next_step ∈ {negotiation, application}` | v1 |
| `new` \| `visit_scheduled` \| `visited` \| `negotiating` → `lost` | compte rendu `abandon` ET aucune autre visite active | v1 |
| tout état → `won` \| `lost` | manuel, `contact.update` (B-33) | MVP |
| `lost` → `new` | nouvelle demande | MVP |

Étapes terminales : `won` (conclu) et `lost` (perdu). Le passage automatique à `lost` ne part que d'une étape non terminale (`new`, `visit_scheduled`, `visited`, `negotiating`). `won` ne change jamais automatiquement ; `lost` ne se rouvre que par une nouvelle demande ou une nouvelle visite. Chaque transition écrit un `contact_event` de type `stage_change`.

---

## G. Rôles et permissions

### G.1 Rôles

- Rôles système, non modifiables, créés par la migration : `manager` (Gestionnaire), `secretary` (Secrétariat), `agent` (Agent).
- Propriétaire : **pas un rôle**. Lien `property.owner_id` → `property_owner` (v2). Accès par `private.is_owner_of()` et `owner_property_stats()`. Il ne lit jamais directement `inquiry`, `visit` ni `contact`.
- Super-admin : table `platform_admin` (v2). Il accède seulement à S-01 à S-07, par des fonctions d'agrégats (`platform.agency_stats()`, `platform.create_agency()`). Il ne lit jamais les tables métier ni les secrets FedaPay.
- Un utilisateur peut être membre de plusieurs agences, avec un rôle par agence (BO-23).
- Rôles personnalisés (copie d'un rôle système, puis modification) : v2 (BO-14).

### G.2 Permissions × rôles

`all` = toutes, `own` = siennes (G.3), `—` = aucune, `oui` = booléen.

| Permission | Gestionnaire | Secrétariat | Agent | Écrans | Version |
|---|---|---|---|---|---|
| `property.read` | all | all | all | B-10, B-11 | MVP |
| `property.create` | all | all | — | B-12 | MVP |
| `property.update` | all | all | — | B-13, F.1 (`reserved`, `rented`, `sold`) | MVP |
| `property.publish` | all | — | — | B-11 | MVP |
| `property.archive` | all | — | — | B-11 | MVP |
| `property.feature` | all | — | — | B-14 | MVP |
| `property.confirm` | all | all | own | B-15, B-16 (A-07, A-08 en v2) | MVP |
| `property.exact_address` | all | all | own | B-11, B-13 (A-02 en v1) | MVP |
| `catalog.manage` | all | — | — | B-37 à B-42 | MVP |
| `inquiry.read` | all | all | own | B-20, B-21, B-06 | MVP |
| `inquiry.process` | all | all | own | B-22 | MVP |
| `visit.read` | all | all | own | B-23, B-25 (A-01, A-02 en v1) | MVP |
| `visit.create` | all | all | — | B-26 | MVP |
| `visit.assign` | all | all | — | B-26 (B-27 en v1) | MVP |
| `visit.cancel` | all | all | — | B-29 | MVP |
| `visit.update_status` | all | all | own | B-67 (A-03 en v1) | MVP |
| `visit.be_assigned` | — | — | oui | liste d'agents de B-26 et B-27 ; capacité H.1 | MVP |
| `contact.read` | all | all | own | B-30, B-31 | MVP |
| `contact.create` | all | all | — | B-32 | MVP |
| `contact.update` | all | all | — | B-32, B-33 | MVP |
| `contact.delete` | all | — | — | B-66 | MVP |
| `team.manage` | all | — | — | B-43 à B-45 | MVP |
| `settings.manage` | all | — | — | B-53 à B-56 (B-57, B-59 en v1) | MVP |
| `visit.reschedule` | all | all | — | B-28 | v1 |
| `visit.report` | all | — | own | A-04 | v1 |
| `absence.manage` | all | all | own | B-48, B-49 | v1 |
| `payment.read` | all | all | — | B-34, B-35 | v1 |
| `payment.mark_refunded` | all | — | — | B-36 | v1 |
| `audit.read` | all | — | — | B-63, B-64 | v1 |
| `owner.manage` | all | all | — | B-50 à B-52 | v2 |
| `role.manage` | all | — | — | B-46, B-47 | v2 |
| `notification_settings.manage` | all | — | — | B-60 à B-62 | v2 |
| `property.import` | all | — | — | B-65 | v2 |
| `property.review` | all | — | — | B-17 à B-19 | v3 |

Arbitrages :
- L'Agent reçoit `inquiry.read` et `inquiry.process` en `own`, parce que la décision 6 lui envoie les alertes de ses biens. Il ne convertit pas une demande en visite : pas de `visit.create`.
- Le Secrétariat reçoit `visit.update_status` en `all`, parce qu'au MVP personne d'autre ne marque une visite effectuée (pas d'espace agent).

### G.3 Définition de « own » (siennes)

| Objet | `own` = |
|---|---|
| Bien (`property.confirm`) | `property.agent_id = my_member_id()` |
| Bien (`property.exact_address`) | `property.agent_id = my_member_id()` OU une visite active ou `done` de ce bien m'est affectée, avec `starts_at` entre now() − 24 h et now() + 24 h |
| Demande | `inquiry.property.agent_id = my_member_id()` |
| Visite (`read`, `update_status`, `report`) | `visit.agent_id = my_member_id()` |
| Contact | une de ses visites m'est affectée, ou une de ses demandes porte sur un bien dont je suis l'agent |
| Absence | `member_absence.membership_id = my_member_id()` |

Le serveur revérifie la permission sur toute action sensible : publication, archivage, changement de rôle, désactivation, anonymisation, remboursement. L'interface masque ce qui est interdit. Un appel direct interdit renvoie 403 (E-02).

---

## H. Règles métier chiffrées

### H.1 Capacité des créneaux (v1, VIS-09)

Un créneau `[s, s + visit_duration_min[` est proposé pour le bien B si toutes ces conditions sont vraies :
1. `s` est dans une plage de `visit_slot_rule` du jour (heure de Lomé), hors `slot_exception` fermée, avec `s ≥ now() + min_notice_hours` (2 h) et `s ≤ now() + booking_horizon_days` (14 j).
2. Aucune visite active de B ne chevauche le créneau.
3. N < A, où :
   - N = nombre de visites actives de l'agence qui chevauchent le créneau, affectées ou non ;
   - A = nombre de membres `is_active` avec `visit.be_assigned`, sans `member_absence` qui chevauche.

Pas de soustraction des agents « déjà en visite » : ils sont déjà comptés dans N. Exemple : 3 agents, 2 visites à 10 h → 2 < 3, le créneau reste proposé.

`book_visit` vérifie puis insère dans la même transaction, sous `pg_advisory_xact_lock(hashtext(agency_id::text))` (ADR-16).

### H.2 Annulation, report, remboursement (v1, VIS-12)

Valeurs figées sur `visit` au moment de la réservation : `fee_amount`, `cancel_deadline_hours` (défaut 24), `late_policy` (défaut `keep`). Une annulation est « à temps » si `cancelled_at ≤ starts_at − cancel_deadline_hours`.

| Cas | Résultat |
|---|---|
| Le visiteur annule à temps | Un report est proposé d'abord (si `reschedule_count = 0`). S'il confirme l'annulation : paiement → `refund_due` (intégral). |
| Le visiteur annule en retard, ou `no_show` | `late_policy = keep` → frais conservés ; `refund` → `refund_due`. |
| Le visiteur demande un report après le délai | Refusé (C-04 masqué). Il peut seulement annuler. |
| Report par le visiteur | 1 au plus par visite, avant le délai, vers un créneau libre (H.1). |
| L'agence reporte (B-28) | Ne compte pas dans la limite. SMS au visiteur avec le lien C-03, qui permet d'annuler avec remboursement intégral quel que soit le délai. |
| L'agence annule (`agency`, `agent_absent`, `property_unavailable`) | Paiement → `refund_due` (intégral, obligatoire). SMS au visiteur. |
| Paiement échoué ou expiré | Visite → `expired`, créneau libéré, aucun remboursement (rien d'encaissé). |
| Visite programmée par un membre (`booked_by = member`) | Aucun paiement en ligne. Les frais éventuels se règlent hors DIA. |

L'agence rembourse elle-même, puis marque le paiement `refunded` avec une référence (B-36). Le statut est visible par le visiteur sur C-03.

### H.3 Fraîcheur (MVP, BO-05)

- Départ : `availability_confirmed_at` = `published_at` à la publication.
- J+30 (`is_stale`) : le bien passe dans le 3e groupe du tri (H.7, biens périmés). Notification une seule fois (`freshness_notified_at`).
- J+45 (`is_hidden`) : le bien n'est plus visible. Son URL publique renvoie E-01 (404). Notification une seule fois (`hidden_notified_at`). Les visites sont gardées.
- Job SQL pg_cron chaque jour à 06:00 UTC (= 06:00 à Lomé).
- Le statut n'est jamais modifié : la visibilité est un calcul.

### H.4 Photos (MVP)

| Règle | Valeur |
|---|---|
| Minimum pour publier | `agency_settings.min_photos`, défaut 3, réglable de 1 à 10 |
| Maximum par bien | 30 |
| Fichier choisi | JPEG, PNG ou WebP ; 10 Mo au plus avant réduction |
| Réduction (navigateur ; toutes les variantes sont produites avant l'envoi, aucune n'est générée côté serveur) | `list` : 480 px de large, WebP qualité 0,8 ; `detail` : 1280 px, WebP 0,8 ; `og` (couverture seulement) : 1200×630 JPEG 0,8. Repli JPEG si le navigateur n'encode pas le WebP. L'original n'est pas conservé. |
| Couverture | exactement 1 par bien |
| Suppression sous le minimum | refusée sur un bien `published` ou `reserved` |
| Erreur | message pour chaque fichier, sans perdre le formulaire |

### H.5 Dédoublonnage et anonymisation des contacts (MVP)

- Clé : `(agency_id, phone_e164)`, normalisée par libphonenumber-js, pays par défaut TG. Un même numéro peut exister dans deux agences.
- Le nom saisi est gardé sur chaque demande (`inquiry.submitted_name`). `contact.full_name` est fixé à la création. Il ne change ensuite que par B-32 (avec un `contact_event` `name_change`), ou par le nom d'un compte vérifié par code (v1). *(arb. : le numéro n'est pas vérifié au MVP, donc un tiers pourrait écraser le nom ; la règle « nom le plus récent » du PRD est retirée.)*
- Un nouvel e-mail ne remplit `contact.email` que si ce champ est vide.
- Anonymisation (B-66) : `full_name = 'Contact supprimé'`, `phone_e164 = NULL`, `email = NULL`, `consent_at = NULL`, `deleted_at = now()`. Elle efface aussi `submitted_name` et `message` des demandes liées, et `note` des `contact_event`. Les visites et les paiements sont gardés. Une entrée `audit_log` est écrite. L'opération est irréversible.

### H.6 Mise en avant (MVP, BO-04)

- Active si `featured_until ≥ aujourd'hui` (date de Lomé), jusqu'à 23:59:59 ce jour-là.
- Au plus `max_featured` biens actifs à la fois (défaut 6, réglable de 0 à 20). Le 7e est refusé avec un message.
- Effet seulement si le bien est visible et non `is_stale`. Un bien mis en avant mais périmé est classé dans le groupe des périmés.

### H.7 Tri « Recommandés » jusqu'à la v3 (PUB-03)

Ordre des groupes :
1. Biens mis en avant actifs et non périmés.
2. Autres biens non périmés.
3. Biens périmés (J+30 à J+45).

Dans chaque groupe : `published_at` décroissant. Le score pondéré (REC-01) arrive en v3.

### H.8 Biens similaires (MVP, PUB-08)

- Candidats : biens visibles de la même agence, hors le bien affiché.
- Critères stricts : même `transaction`, même `property_type_id`, même `neighborhood_id`, `price_monthly_equiv` (location) ou `price` (vente) à ±25 %.
- Moins de 4 résultats → on élargit dans cet ordre : même ville au lieu du quartier ; puis tout type ; puis sans fourchette de prix.
- Tri : `published_at` décroissant. 4 biens au plus.

### H.9 Bien devenu indisponible (MVP)

Déclencheur : passage de `published` ou `reserved` vers `rented`, `sold`, `draft` ou `archived`.

| Effet | Version |
|---|---|
| Les visites actives à venir de ce bien passent `cancelled` (`cancelled_by = system`, `cancel_reason = property_unavailable`). | MVP |
| Notification in-app + e-mail à l'agent de chaque visite et aux membres avec `visit.assign`. | MVP |
| B-25 affiche le lien WhatsApp prérempli d'excuse, avec le lien de la recherche filtrée sur le même type et le même quartier. | MVP |
| Les demandes `new` ou `qualified` du bien restent ouvertes. | MVP |
| Paiements `paid` → `refund_due` ; `pending` → `expired`. | v1 |
| SMS au visiteur avec le lien des biens similaires. | v1 |

Le masquage automatique (J+45) ne déclenche pas H.9.

### H.10 Formats et limites

| Sujet | Règle |
|---|---|
| Fuseau | Stockage `timestamptz` UTC. Affichage `Africa/Lome` (UTC+0, sans heure d'été), dans `agency_settings.timezone`. Horaires pg_cron en UTC. |
| Monnaie | `integer` FCFA (`XOF`), sans décimales. Affichage « 150 000 FCFA » (espace insécable fine), par `Intl.NumberFormat('fr-FR')`. |
| Téléphones | E.164 en base. Saisie avec sélecteur d'indicatif, +228 présélectionné. Affichage « +228 90 00 00 00 ». WhatsApp : `https://wa.me/<E.164 sans +>?text=<urlencodé>`. |
| Dates | « 05/12/2026 » ; forme longue « vendredi 5 décembre 2026 » ; heures « 14 h 30 » ; dayjs locale `fr`. |
| Référence | `{ref_prefix}-{numéro sur 4 chiffres}` (ex. `IMM-0042`), attribuée à la création, jamais réutilisée. |
| URL d'un bien | `/biens/{reference}/{slug}` ; un slug différent redirige en 301 vers le bon. |
| Listes | 20 par page (public et back-office). |
| Textes | nom 2 à 80 caractères ; message 1 000 ; titre 120 ; description 5 000. |
| Anti-spam | Turnstile + 5 envois par numéro par heure + 20 par IP par heure. Au-delà : « Trop de demandes, réessayez dans une heure. » |
| Délai de réponse annoncé (P-06, P-11) | `response_delay_hours`, défaut 24 h. |
| Liens | invitation 7 j ; réinitialisation 1 h ; jeton de visite = fin de la visite + 7 j (32 octets aléatoires, base64url, stocké en SHA-256). |
| Domaine inconnu | E-01 de la plateforme (404). |
| Largeur cible | Site public, compte visiteur et espace agent conçus d'abord pour 360 px. Back-office, console et espace propriétaire conçus pour ordinateur à partir de 1280 px, utilisables jusqu'à 360 px (navigation basse sur mobile). |

### H.11 Listes de départ (seed, à valider : L-3)

- Villes : Lomé (TG).
- Quartiers de Lomé : Adakpamé, Adidogomé, Agbalépédo, Agoè, Akodésséwa, Amoutivé, Avédji, Baguida, Bè, Bè-Kpota, Cacavéli, Djidjolé, Hédzranawoé, Kégué, Kodjoviakopé, Légbassito, Lomé II, Nyékonakpoè, Sagbado, Tokoin, Totsi, Zanguéra.
- Types de biens : Appartement, Chambre-salon, Studio, Maison, Villa, Terrain, Bureau, Boutique, Entrepôt.
- Caractéristiques : Chambres (number), Salles de bain (number), Salons (number), Surface habitable (number, m²), Surface du terrain (number, m²), Meublé (bool), Cuisine interne (bool), Douche interne (bool), Compteur électrique personnel (bool), Eau courante (bool), Climatisation (bool), Parking (bool), Gardien (bool), Clôture (bool), Titre foncier (bool, catégorie `documents`).

---

## I. Notifications

Destinataires désignés par permission, jamais par nom de rôle. Canaux :
- MVP : e-mail, in-app (B-09) et lien WhatsApp prérempli envoyé à la main par le membre ;
- v1 : SMS ;
- v2 : notification web.

Un visiteur n'a ni e-mail ni in-app. Envoi par `notification` + `/api/jobs/notifications` (ADR-10).

| # | Événement | Destinataire | Canal | Version |
|---|---|---|---|---|
| 1 | Invitation d'un membre | personne invitée | e-mail | MVP |
| 2 | Réinitialisation du mot de passe | utilisateur | e-mail (Supabase Auth, SMTP) | MVP |
| 3 | Nouvelle demande (information ou visite) | `property.agent_id`, s'il est actif et a `inquiry.read` ; sinon les membres avec `inquiry.process` = all | e-mail + in-app | MVP |
| 4 | Réponse à une demande | contact | lien WhatsApp (B-21) | MVP |
| 5 | Visite programmée ou modifiée (B-26) | agent de la visite | e-mail + in-app | MVP |
| 5b | idem | contact | lien WhatsApp (B-25) ; SMS (v1) | MVP / v1 |
| 6 | Visite annulée | agent de la visite + membres avec `visit.assign` | e-mail + in-app | MVP |
| 6b | idem | contact | lien WhatsApp (B-25) ; SMS (v1) | MVP / v1 |
| 7 | Visite à réaffecter (membre désactivé ; absence en v1) | membres avec `visit.assign` | e-mail + in-app | MVP |
| 8 | Membre désactivé | membres avec `team.manage` | in-app | MVP |
| 9 | Disponibilité à confirmer (J+30) | `property.agent_id`, s'il a `property.confirm` ; sinon les membres avec `property.confirm` = all | e-mail + in-app | MVP |
| 10 | Bien masqué (J+45) | les mêmes que le 9, + membres avec `property.publish` | e-mail + in-app | MVP |
| 11 | Bien devenu indisponible avec visites | voir H.9 | in-app + e-mail ; WhatsApp ; SMS (v1) | MVP / v1 |
| 12 | Code de connexion (visiteur, propriétaire) | utilisateur | SMS (Send SMS Hook) | v1 / v2 |
| 13 | Réservation confirmée (payée ou gratuite) | visiteur | écran P-16 + SMS (avec lien C-03) | v1 |
| 13b | idem | membres avec `visit.assign` | e-mail + in-app | v1 |
| 14 | Visite affectée (B-27) | agent | e-mail + in-app (+ web en v2) ; lien WhatsApp vers le visiteur (A-02) | v1 |
| 15 | Rappel la veille à 18:00 (heure de Lomé) | visiteur | SMS | v1 |
| 15b | idem | agent | e-mail + in-app | v1 |
| 16 | Visite reportée | visiteur | SMS | v1 |
| 16b | idem | agent + membres avec `visit.assign` | e-mail + in-app | v1 |
| 17 | Paiement échoué ou expiré | visiteur | écran P-15 seulement | v1 |
| 18 | Remboursement à faire (`refund_due`, dont VIS-13) | membres avec `payment.mark_refunded` | e-mail + in-app | v1 |
| 18b | idem | visiteur | SMS « remboursement en cours » | v1 |
| 19 | Remboursement effectué | visiteur | SMS | v1 |
| 20 | Aucun webhook FedaPay 15 min après une transaction | membres avec `settings.manage` + alerte Sentry | e-mail | v1 |
| 21 | Compte rendu déposé | membres avec `visit.report` = all | in-app | v1 |
| 22 | Compte rendu manquant (J+1 après `done`, vérifié toutes les 15 min) | agent de la visite | e-mail + in-app | v1 |
| 23 | Plafond mensuel de SMS atteint à 80 % | super-admin (`ALERT_EMAIL`) | e-mail | v1 |
| 24 | Invitation d'un propriétaire | propriétaire | SMS ou lien WhatsApp (B-51) | v2 |
| 25 | Disponibilité à confirmer (propriétaire) | propriétaire | SMS (lien O-06) | v2 |
| 26 | Agence suspendue ou réactivée | membres avec `settings.manage` | e-mail | v2 |
| 27 | Bien déposé à valider | membres avec `property.review` | e-mail + in-app | v3 |
| 28 | Correction demandée, bien publié ou refusé | propriétaire | SMS | v3 |

---

## J. Architecture

### J.1 ADR (liste finale)

| ID | Décision | Alternative écartée | Conséquence | Version |
|---|---|---|---|---|
| ADR-01 | Une seule instance multi-agences : une application Next.js, un projet Supabase. | Une installation par agence | Coût bas ; l'isolation repose sur RLS et pgTAP. | MVP |
| ADR-02 | `proxy.ts` (Next.js 16) réécrit tout hôte ≠ `NEXT_PUBLIC_APP_HOST` vers `app/sites/[site]/…`, sans lire la base. Le layout résout l'agence par `getAgencyByHost(host)` avec `'use cache'`, `cacheTag('host:'+host)` et `cacheLife('hours')`. Les domaines non principaux redirigent en 301 vers le principal. | Requête en base dans le proxy ; chemin `/agence-x` ; dossier `_sites` (les dossiers `_` ne sont pas routables) | Pages publiques en cache par hôte. `revalidateTag` à la publication, à la modification d'un bien et au changement de marque ou de domaine. | MVP |
| ADR-03 | L'anonyme n'accède qu'au schéma `public_api` (`SECURITY DEFINER`, `search_path=''`). Écritures par Server Action + Turnstile. Adresse exacte dans `property_private_location`. Lecture côté serveur par `src/server/public/*` typé. | Vues par défaut (contournent RLS) ; clé secrète pour lire | Aucune donnée privée par la clé publique ; plus de SQL à tester. | MVP |
| ADR-04 | Membres : e-mail + mot de passe (MVP). Visiteurs : numéro + code SMS (v1). Propriétaires : numéro + code SMS (v2). Pas de Google. | Compte e-mail pour tous ; OAuth Google | Coût SMS à partir de la v1 seulement. | MVP / v1 / v2 |
| ADR-05 | Permissions en base, appliquées par RLS via `private.is_member()` et `private.has_perm()`, qui lisent `membership`. Aucun `agency_id` ni aucune permission dans le JWT. Revérification côté serveur des actions sensibles. | `agency_id` dans le JWT (Custom Access Token Hook) | Plusieurs agences par utilisateur ; désactivation immédiate ; une sous-requête indexée par politique. | MVP |
| ADR-06 | MUI v9, thème `cssVariables: true` construit depuis `design/tokens.json` (design system « DIA »). `@mui/material-nextjs/v16-appRouter`. Marque d'agence (2 couleurs + logo) par `BrandThemeProvider`. Contraste ≥ 4,5:1 exigé. | CSS du design system à part ; Tailwind | Un seul système de style ; composants DIA recréés sur MUI. | MVP |
| ADR-07 | Filtres publics dans l'URL (`searchParams`). Formulaires : react-hook-form + zod (schéma partagé navigateur et serveur). Redux Toolkit seulement pour l'état d'interface du back-office, avec un store créé dans un fournisseur client. | Filtres et assistant dans Redux | Recherche partageable et rendue côté serveur. | MVP |
| ADR-08 | FedaPay : un webhook par agence `POST /api/webhooks/fedapay/[agencyId]`. Signature `X-FEDAPAY-SIGNATURE` vérifiée avec le secret de l'agence et du mode. Transaction relue par l'API. Idempotence par `payment.provider_txn_id` et `payment_webhook_event`. Réconciliation toutes les 15 min par `/api/jobs/reconcile-payments`. | Webhook unique ; réconciliation en SQL pur | Chaque agence crée son webhook, guidée par B-59. | v1 |
| ADR-09 | Jobs : pg_cron. Les jobs SQL purs (fraîcheur, expiration des paiements en attente) tournent dans la base. Les jobs HTTP passent par `net.http_post` → routes Next `/api/jobs/*` (Bearer `JOBS_SECRET`, URL et secret dans Vault). Pas d'Edge Functions en MVP ni en v1. | Vercel Cron ; Edge Functions Deno | Un seul environnement d'exécution ; routes de jobs idempotentes. | MVP |
| ADR-10 | Notifications : table `notification` + adaptateurs `EmailSender` (MVP), `SmsSender` (v1), `WebPushSender` (v2). Vidée chaque minute par `/api/jobs/notifications` (`FOR UPDATE SKIP LOCKED`, 5 essais, délai croissant). | Envoi direct dans l'action | Un échec d'envoi ne bloque jamais l'action. | MVP |
| ADR-11 | Images réduites dans le navigateur (H.4), puis envoyées directement dans Storage par `createSignedUploadUrl`, émise par une Server Action qui vérifie `property.update`. `next/image` sans optimisation Vercel (`unoptimized`). | `sharp` côté serveur (limites de corps 1 Mo et 4,5 Mo) ; transformation Supabase | Envoi léger en 3G ; `sharp` n'est pas installé. | MVP |
| ADR-12 | Vercel Pro dès que la démo est montrée à une agence. Supabase gratuit pour la démo tant qu'aucune donnée réelle n'est saisie, Pro dès le pilote. Hostinger mis de côté jusqu'après le pilote. | Vercel Hobby (usage non commercial) ; test Hostinger en parallèle | 20 $ + 25 $ par mois au pilote. | MVP |
| ADR-13 | Monolithe modulaire. 4 modules au MVP (J.2). Les autres arrivent avec leur version. Frontières vérifiées par `eslint-plugin-boundaries`. Les écritures SQL entre modules sont des fonctions du module cible. | 8 modules dès la fondation | Moins de structure vide au MVP. | MVP |
| ADR-14 | Domaine applicatif unique `app.<domaine-dia>` pour le back-office, l'espace agent, la console et l'espace propriétaire. Les domaines d'agence ne servent que les pages P-* et C-*. Cookies sans attribut `Domain`. | `/admin` sur chaque domaine d'agence | Une session et une PWA pour les membres ; redirections Auth courtes. | MVP |
| ADR-15 | Secrets FedaPay dans Supabase Vault, lus seulement par `private.get_fedapay_secret()` (rôle serveur). Champs en écriture seule dans B-59. | Chiffrement maison ; clés en clair | Secrets chiffrés aussi dans les sauvegardes. | v1 |
| ADR-16 | Réservation atomique : `book_visit()` en SQL, avec verrou consultatif par agence, contraintes d'exclusion et règle H.1 dans la même transaction. | Vérifier puis insérer côté Next | Pas de double réservation ; tests pgTAP. | v1 |
| ADR-17 | Protection de l'OTP : Turnstile sur C-01 et O-01. Send SMS Hook → route `/api/auth/send-sms` (Standard Webhooks) avec liste blanche d'indicatifs (`SMS_ALLOWED_COUNTRY_CODES`), plafond mensuel et alerte à 80 %, et délai de 3 s pour le fournisseur. | Limites par défaut de Supabase seules | Pas de facture SMS imprévue. | v1 |
| ADR-18 | Budget de performance mesuré (TRA-04) par Lighthouse à chaque déploiement. Un spike sur P-01 et P-03 en MUI, fait avant les autres écrans publics, tranche entre MUI partout et HTML + variables CSS du thème sur les pages P-*. | « Utilisable en 3 s en 3G », sans mesure | Le choix se fait sur une mesure (L-5). | MVP |
| ADR-19 | Sauvegardes : Supabase Pro quotidien, plus chaque semaine `supabase db dump` et une copie du bucket des médias hors Supabase (`/api/jobs/backup-media`). Configuration Auth versionnée dans `supabase/config.toml`. Restauration testée dans un projet neuf avant le pilote. Objectifs : perte de 24 h au plus, rétablissement en 4 h. | Se fier aux sauvegardes Supabase seules (sans Storage) | Les photos sont récupérables. | MVP (sortie) |
| ADR-20 | E-mail transactionnel (Brevo ou Resend, offre gratuite : L-1). Branché en SMTP personnalisé de Supabase Auth dès la fondation, et par API derrière `EmailSender`. Domaine d'envoi vérifié (SPF, DKIM). Modèles en français. | SMTP intégré de Supabase (2 e-mails/h, équipe seulement) | Aucune invitation ne part sans lui. | MVP |
| ADR-21 | Interfaces d'abord (MVP) : schéma SQL, types générés et seed de démo d'abord ; puis tous les écrans MVP sur des fonctions d'accès (`getProperties()`…) en implémentation fictive (`DIA_DATA_SOURCE=mock`) ; puis branchement réel (`supabase`) sans toucher aux écrans. | Écrans et données au fil de l'eau | Données fictives de la forme exacte des vraies ; navigation testée tôt. | MVP |
| ADR-22 | Statistiques : compteurs journaliers `property_daily_stats`, sans cookie ni identifiant de session, jusqu'à la v3. Le suivi par session (`event`) n'arrive qu'avec le bandeau P-09. | Suivi par session dès la v1 | Pas de bandeau au MVP ; avis du juriste requis (L-4). | MVP |

### J.2 Modules par version

| Module (`src/modules/…`) | Responsabilité | Tables possédées | Version |
|---|---|---|---|
| `platform` | Identité, membres, invitations, rôles et permissions, agences, domaines, réglages, textes légaux, journal | `agency`, `agency_domain`, `agency_settings`, `agency_legal_text`, `profile`, `role`, `permission`, `role_permission`, `membership`, `invitation`, `audit_log`, `rate_limit` | MVP |
| `catalog` | Biens, médias, localisation, types, caractéristiques, villes et quartiers, fraîcheur, statistiques | `property`, `property_private_location`, `property_feature`, `property_media`, `property_type`, `feature`, `property_type_feature`, `city`, `neighborhood`, `property_daily_stats` | MVP |
| `crm` | Contacts, demandes, visites (simples puis complètes), comptes rendus | `contact`, `contact_event`, `inquiry`, `visit` ; v1 : `visit_history`, `visit_report` | MVP |
| `notifications` | File, adaptateurs, centre in-app | `notification` ; v2 : `notification_preference`, `message_template`, `push_subscription` | MVP |
| `booking` | Créneaux, capacité, absences, réservation visiteur, compte visiteur | `visit_slot_rule`, `slot_exception`, `member_absence` | v1 |
| `payments` | FedaPay, webhook, réconciliation, remboursements | `agency_payment_config`, `payment`, `payment_webhook_event` | v1 |
| `owners` | Propriétaires, invitations par téléphone, statistiques propriétaire | `property_owner` | v2 |
| `console` | Super-admin, réglages de la plateforme | `platform_admin`, `platform_setting` | v2 |
| `recommendation` | Score, personnalisation, suivi par session | `event` | v3 |

### J.3 Bibliothèques (versions majeures fixées)

Vérification du 5 déc. 2026 :
- versions : registre npm (`registry.npmjs.org/<paquet>/latest`) ;
- API : Context7 (`/vercel/next.js` pour `proxy.ts` ; `/mui/material-ui` pour `AppRouterCacheProvider` ; `/supabase/supabase` pour `@supabase/ssr` `getAll`/`setAll` et la clé publiable ; `/colinhacks/zod` pour Zod 4) ;
- l'entrée `v16-appRouter` figure dans les `exports` de `@mui/material-nextjs@9.6.0`.

Les versions exactes sont verrouillées par `package-lock.json` (npm).

| Paquet | Plage fixée | Dernière vérifiée | Rôle | Version produit |
|---|---|---|---|---|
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
| `@hookform/resolvers` | `^7` | 7.0.12 | Pont rhf ↔ zod (pair : zod ^4) | MVP |
| `libphonenumber-js` | `^1` | 1.13.18 | E.164 | MVP |
| `@marsidev/react-turnstile` | `^1` | 1.6.4 | CAPTCHA | MVP |
| `server-only` | `0.0.1` | 0.0.1 | Interdit l'import client du code serveur | MVP |
| `@sentry/nextjs` | `^11` | 11.23.0 | Erreurs | Sortie du MVP |
| `eslint` + `eslint-config-next` | `^9` (≥ 9 exigé ; eslint 10 non vérifié avec la config Next) / `^16` | — / 16.5.0 | Lint | MVP (dev) |
| `eslint-plugin-boundaries` | `^7` | 7.4.5 | Frontières des modules | MVP (dev) |
| `prettier` | `^3` | 3.10.2 | Formatage | MVP (dev) |
| `vitest`, `@testing-library/react` | `^5` / `^16` | 5.1.2 / 16.3.3 | Tests unitaires | MVP (dev) |
| `@playwright/test` | `^1` | 1.65.2 | e2e | MVP (dev) |
| `fedapay` | `^1` | 1.2.5 | SDK, `Webhook.constructEvent` | v1 |
| `leaflet`, `react-leaflet` | `^1.9` / `^5` | 1.9.4 / 5.0.0 | Carte OSM (cercle décalé) | v1 |
| `web-push` | `^4` | 4.0.0 | Notification web | v2 |
| `@vercel/sdk` | `^1` | 1.28.72 | Domaines par API | v2 |

Ne pas installer : Prisma, Tailwind, Axios, NextAuth, `sharp`, RTK Query (sauf besoin en v1), un pack d'icônes tiers (icônes DIA en SVG).

### J.4 Structure du dépôt

```
/AGENTS.md, /CLAUDE.md (@AGENTS.md), /.env.example, /next.config.ts, /package.json
/design/tokens.json, /design/icons/*.svg
/docs/{prd.md, inventaire-ecrans.md, architecture.md, plan.md, referentiel.md, textes-mvp.md, runbooks/{domaine.md, restauration.md, creer-agence.md}}
/scripts/{create-agency.ts, import-properties.ts, seed-demo.ts}
/supabase/{config.toml, migrations/, tests/ (pgTAP), seed.sql, seed/{cities.csv, neighborhoods-lome.csv, property-types.csv, features.csv, roles-permissions.csv}}
/src/proxy.ts
/src/app/(app)/…              domaine applicatif : connexion, invitation, agences, [agence]/…, console (v2), proprietaire (v2)
/src/app/sites/[site]/…       sites publics (P-*, C-* en v1)
/src/app/api/jobs/*           notifications, backup-media ; v1 : reconcile-payments, reminders
/src/app/api/webhooks/fedapay/[agencyId]/route.ts   (v1)
/src/app/api/auth/send-sms/route.ts                 (v1)
/src/modules/{platform,catalog,crm,notifications}/{index.ts, actions.ts, data/{index.ts, mock.ts, supabase.ts}, components/}
/src/server/public/           lecture publique typée (types de public_api)
/src/server/admin/            seul endroit qui importe le client à clé secrète
/src/lib/supabase/{browser.ts, server.ts, types.ts}
/src/theme/, /src/components/dia/, /src/i18n/fr.ts
```

Routes clés du domaine applicatif :
- MVP : `/connexion` (B-01), `/mot-de-passe-oublie` (B-02), `/nouveau-mot-de-passe` (B-03), `/invitation/[token]` (B-04), `/agences` (B-68), `/[agence]/tableau-de-bord` (B-06), `/[agence]/biens`, `/[agence]/demandes`, `/[agence]/visites`, `/[agence]/contacts`, `/[agence]/catalogue/{types,caracteristiques,quartiers}`, `/[agence]/equipe`, `/[agence]/parametres/{identite,domaine,visites,textes-legaux}`, `/[agence]/notifications`, `/profil` ;
- v1 : `/[agence]/agent/…`, `/[agence]/paiements`, `/[agence]/journal` ;
- v2 : `/console/…`, `/proprietaire/…`.

Routes publiques :
- MVP : `/`, `/biens`, `/biens/[reference]/[slug]`, `…/photos`, `…/question`, `…/question/envoyee`, `…/visite`, `…/visite/envoyee`, `/contact`, `/legal/[kind]` ;
- v1 : `…/reserver`, `/compte/connexion`, `/compte/visites`, `/compte/visites/[id]`, `/visite/[token]`, `/compte/profil`.

Sitemap et robots par hôte.

### J.5 Environnements

| Environnement | Front | Données | Hôtes | Migrations | Version |
|---|---|---|---|---|---|
| Local | `next dev` | Supabase CLI local + `seed.sql` | `app.localhost:3000`, `<agence>.localhost:3000` | `supabase db reset` | MVP |
| Preview | Vercel Pro (previews) | base démo | URL de preview + `?host=` interdit en prod | — | MVP |
| Démo | Vercel Pro (projet `dia-demo`) | Supabase gratuit, puis Pro dès qu'une donnée réelle est saisie ; `scripts/seed-demo.ts` | `app.demo.<domaine-dia>`, `*.demo.<domaine-dia>` | CI à chaque fusion sur `main` | MVP |
| Production | Vercel Pro (projet `dia-prod`) | Supabase Pro | `app.<domaine-dia>`, `*.<domaine-dia>`, domaines des agences | CI sur une étiquette `vX.Y.Z` | Sortie du MVP |

### J.6 Variables d'environnement (`.env.example`)

| Variable | Rôle | Version |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet | MVP |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publiable (`sb_publishable_…`) | MVP |
| `SUPABASE_SECRET_KEY` | Clé secrète (ex-`service_role`), seulement dans `src/server/admin` | MVP |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Domaine DIA (L-2) | MVP |
| `NEXT_PUBLIC_APP_HOST` | `app.<domaine-dia>` | MVP |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Anti-spam | MVP |
| `EMAIL_PROVIDER` (`brevo` \| `resend`), `EMAIL_API_KEY`, `EMAIL_FROM` | Envoi par API | MVP |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Lues par `config.toml` (SMTP Supabase Auth) | MVP |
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

### J.7 Tâches planifiées (pg_cron, heure de Lomé = UTC)

| Tâche | Fréquence | Exécution | Version |
|---|---|---|---|
| Fraîcheur (J+30, J+45) | chaque jour à 06:00 | SQL | MVP |
| File des notifications | chaque minute | `/api/jobs/notifications` | MVP |
| Purge de `rate_limit` | chaque jour à 03:00 | SQL | MVP |
| Suppression des fichiers 30 jours après archivage | chaque jour à 03:30 | route `/api/jobs/*` (Storage) | MVP |
| Copie hebdomadaire des médias | chaque semaine | `/api/jobs/backup-media` | MVP (sortie) |
| Expiration des visites en attente de paiement | chaque minute | SQL | v1 |
| Réconciliation FedaPay | toutes les 15 min | `/api/jobs/reconcile-payments` | v1 |
| Alerte I-22 (compte rendu manquant) | toutes les 15 min | SQL + file de notifications | v1 |
| Rappels de visite (I-15) | chaque jour à 18:00 | `/api/jobs/reminders` | v1 |

### J.8 Design system « DIA » : composants

Liste fermée, exportée de l'artefact « DIA — Design System », implémentée sur MUI (68) : AuthCard, Avatar, Banner, BookingCard, BottomBar, Button, Calendar, Checkbox, ChecklistCard, Chip, ConsentBanner, ContactActions, CopyField, DataTable, DeadlineTag, DescriptionList, DetailHeader, EmptyState, FeatureList, FiltersDrawer, FormActions, FormSection, Hero, Icon, IconButton, InstallPrompt, LegalPage, Menu, MessagePreview, Motif, NotificationItem, OfflineBanner, PageHeader, Pagination, PasswordField, PermissionMatrix, PhoneCodeInput, PhotoGallery, PhotoUploader, PriceBreakdown, PropertyCard, PropertyForm, ReasonChooser, ReorderList, SearchBar, SearchField, SegmentedControl, Select, SettingsNav, Sheet, Sidebar, SiteFooter, SiteHeader, Skeleton, SlotPicker, StatCard, StatusPill, Stepper, Switch, SystemPage, Tabs, TextField, Timeline, Toast, TopBar, VisitModeChooser, VisitSummary, WeekCalendar.

Au MVP, seuls ceux qu'utilisent les écrans MVP sont obligatoires. Arrivent avec leur version (v1+) : SlotPicker, PhoneCodeInput, BookingCard, PriceBreakdown, WeekCalendar, Calendar, InstallPrompt, OfflineBanner, PermissionMatrix, ConsentBanner.

### J.9 Textes du MVP

`docs/textes-mvp.md` (textes légaux par défaut, e-mails, messages WhatsApp préremplis, textes des états vides et d'erreur) est rédigé par Lara (Claude) en E0, relu par l'associé et validé par Thibaut. Les textes légaux passent ensuite chez le juriste (L-4) avant E8.

---

## K. Critères d'acceptation (exigences MVP)

Format : **Étant donné** / **Quand** / **Alors**.

| ID | Critère |
|---|---|
| PUB-01 | Étant donné une agence avec 3 biens mis en avant actifs et 10 biens publiés, quand un visiteur ouvre `/`, alors « À la une » montre les 3 biens mis en avant. « Nouveautés » en montre au plus 8, publiés depuis 14 jours ou moins, du plus récent au plus ancien. Une rubrique vide n'apparaît pas. Une agence sans bien affiche un état vide avec ses coordonnées et un bouton WhatsApp. |
| PUB-02 | Étant donné des biens de plusieurs quartiers, quand le visiteur filtre location + Agoè + budget max 100 000, alors seuls les biens visibles qui remplissent ces 3 critères s'affichent, 20 par page. L'URL copiée redonne le même résultat. Une caractéristique non filtrable n'apparaît pas dans les filtres. |
| PUB-03 | Étant donné un bien mis en avant, un bien confirmé il y a 10 jours et un bien confirmé il y a 35 jours, quand la liste s'affiche avec le tri par défaut, alors l'ordre est : mis en avant, confirmé à 10 j, confirmé à 35 j. « Prix croissant » trie par prix. |
| PUB-04 | Étant donné un bien publié, quand sa fiche s'ouvre sur un écran de 360 px, alors le prix, la périodicité, l'avance, la caution, la commission et les frais de visite sont visibles sans clic ni défilement horizontal. |
| PUB-05 | Étant donné un bien avec une adresse privée, quand on inspecte le HTML et les réponses réseau de P-03, alors seuls la ville, le quartier et le repère y figurent. L'adresse et les notes d'accès n'y sont jamais. Aucune carte n'est affichée. |
| PUB-06 | Étant donné un formulaire valide (nom, numéro, message, consentement coché), quand le visiteur l'envoie, alors une `inquiry` `information`/`new` est créée, le contact est créé ou retrouvé par E.164, P-06 annonce le délai de réponse et les destinataires de I-3 reçoivent un e-mail et une notification in-app. Si le consentement n'est pas coché ou le numéro est invalide, rien n'est créé et l'erreur s'affiche sous le champ. |
| PUB-07 | Étant donné une agence en `on_request`, quand le visiteur envoie nom, WhatsApp, jour (J à J+30), moment et consentement, alors une `inquiry` `visit_request` apparaît dans B-20 avec le badge « Visite », P-11 annonce le délai et aucun SMS n'est envoyé. Un jour passé ou au-delà de J+30 est refusé. |
| PUB-08 | Étant donné un bien affiché, quand la fiche s'affiche, alors au plus 4 biens similaires apparaissent selon H.8, jamais le bien lui-même, et l'élargissement suit l'ordre quartier → type → prix. |
| PUB-09 | Étant donné une agence avec un WhatsApp, quand le visiteur touche « Contacter sur WhatsApp », alors `wa.me/228…?text=` s'ouvre avec la référence et le titre, et `whatsapp_clicks` du jour augmente de 1. |
| PUB-10 | Étant donné l'URL d'une fiche, quand on la colle dans WhatsApp, alors l'aperçu montre le titre, la photo `og` et le prix, avec des URL absolues sur le domaine principal. |
| PUB-11 | Étant donné les agences A et B, quand on ouvre le site de A puis celui de B, alors chacun montre son logo, ses couleurs, ses coordonnées et seulement ses biens. Un hôte inconnu affiche E-01 (404). |
| PUB-13 | Étant donné une agence en `contact_only`, quand une fiche s'ouvre, alors « Demander une visite » est absent et l'action principale est « Une question ». En `on_request`, c'est « Demander une visite ». Un bien `reserved` n'a pas d'action de visite et porte le badge « Réservé ». |
| PUB-14 | Étant donné 5 envois avec le même numéro dans l'heure, quand un 6e est envoyé, alors il est refusé avec le message H.10. Sans jeton Turnstile valide, l'envoi est refusé. |
| PUB-15 | Étant donné une agence sans texte saisi, quand on ouvre `/legal/privacy`, alors le texte par défaut s'affiche avec le nom de l'agence. Après saisie dans B-56, c'est le texte de l'agence qui s'affiche. |
| VIS-02 | Étant donné un défaut d'agence à 5 000 et un bien avec `visit_fee` NULL, quand la fiche s'affiche, alors on lit « Frais de visite : 5 000 FCFA (à régler à l'agence) ». Avec `visit_fee = 0` : « Visite gratuite ». |
| VIS-06 | Étant donné deux demandes avec `+22890000000` et `90 00 00 00`, quand elles arrivent, alors une seule fiche contact existe, avec 2 demandes, et `full_name` reste celui de la première (le second nom est dans `submitted_name`). |
| VIS-10 | Étant donné un gestionnaire dans B-55, quand il choisit un mode, alors seuls `contact_only` et `on_request` sont proposés au MVP. Le changement est écrit dans `audit_log` et visible sur le site après au plus 1 min. |
| BO-01 | Étant donné 3 demandes `new` et 1 visite `to_reassign`, quand un membre avec `inquiry.read` = all et `visit.assign` ouvre B-06, alors il voit les compteurs 3 et 1. Un Agent ne voit que les demandes de ses biens. |
| BO-02 | Étant donné un membre avec `property.create`, quand il ferme l'assistant à l'étape 3, alors le brouillon est gardé. Avec moins de `min_photos` photos, « Publier » est désactivé et un message dit combien il en manque. |
| BO-03 | Étant donné un bien `published`, quand un membre avec `property.archive` l'archive, alors son URL publique renvoie E-01 dans la minute. Un membre sans `property.publish` ne voit pas « Publier », et l'appel direct à l'action renvoie 403. |
| BO-04 | Étant donné un bien mis en avant jusqu'au 10/12/2026, quand il est 00:00 le 11/12/2026 à Lomé, alors il n'est plus dans « À la une ». Un 7e bien mis en avant est refusé si `max_featured = 6`. |
| BO-05 | Étant donné un bien confirmé il y a 31 jours, quand le job de 06:00 tourne, alors une seule notification I-9 part et le bien apparaît dans B-15. À 46 jours, il disparaît du site et I-10 part. Après une confirmation dans B-16, il réapparaît immédiatement. |
| BO-06 | Étant donné une agence créée par le script, quand le gestionnaire ouvre B-37 et B-39, alors il voit le catalogue de départ et peut ajouter un type invisible des autres agences. Un élément utilisé ne se supprime pas : il se désactive. |
| BO-07 | Étant donné une demande `new`, quand le secrétariat la refuse sans motif, alors c'est bloqué. Avec un motif, elle passe `refused` et `handled_at` est rempli. Quand il la convertit dans B-26, elle passe `converted` avec `visit_id`. |
| BO-08 | Étant donné une demande de visite, quand le secrétariat la convertit (date, heure, agent), alors une visite `assigned` est créée, le contact passe `visit_scheduled`, l'agent reçoit I-5 et B-25 propose le lien WhatsApp de confirmation. Après l'heure, « Effectuée » (B-67) la passe `done` et le contact `visited`. Avant l'heure, B-67 est refusé. |
| BO-09 | Étant donné une fiche contact, quand un membre passe l'étape à `lost` avec une note, alors l'étape, la note, l'auteur et la date apparaissent dans l'historique. |
| BO-11 | Étant donné un gestionnaire, quand il désactive un membre, alors la requête suivante de ce membre est refusée, ses visites à venir passent `to_reassign` et I-7 part. Il ne peut pas désactiver le dernier gestionnaire actif. |
| BO-12 | Étant donné un gestionnaire, quand il change la couleur principale (B-53), alors le site l'affiche après au plus 1 min. Une couleur de contraste < 4,5:1 est refusée. B-54 affiche le domaine sans permettre de le modifier. |
| BO-13 | Étant donné une publication, un changement de rôle et une anonymisation, quand on lit `audit_log`, alors 3 lignes existent avec l'acteur, la cible et l'état avant/après. |
| BO-15 | Étant donné un gestionnaire dont l'agence n'a ni logo ni bien, quand il se connecte pour la première fois, alors B-05 liste 5 étapes avec leur état (fait / à faire). |
| BO-19 | Étant donné le seed des quartiers de Lomé, quand le gestionnaire ajoute « Avépozo », alors il apparaît dans les filtres et dans B-12. Un quartier utilisé ne peut que se désactiver. |
| BO-20 | Étant donné un contact avec 2 demandes et 1 visite, quand le gestionnaire l'anonymise, alors le nom, le numéro, l'e-mail et les messages sont effacés, la visite reste et une ligne `audit_log` est écrite. Un Secrétariat ne voit pas le bouton. |
| BO-23 | Étant donné un membre de 2 agences, quand il se connecte, alors B-68 lui demande l'agence. Il ne voit ensuite que les données de cette agence, et peut en changer par le menu utilisateur. |
| PLAT-04 | Étant donné `create-agency.ts --name "Immo Test" --prefix IMM --subdomain immo-test --manager x@y.tg`, quand il s'exécute, alors l'agence, son domaine principal, ses réglages, son catalogue et ses quartiers existent, et l'e-mail d'invitation part. Relancé avec le même sous-domaine, il échoue sans rien créer. |
| ACC-01 | Étant donné un membre actif, quand il saisit un e-mail et un mot de passe corrects sur B-01, alors il arrive sur B-06 (ou B-68). Avec un mot de passe faux, le message est identique, que l'e-mail existe ou non. |
| ACC-02 | Étant donné une adresse quelconque, quand on demande la réinitialisation, alors le même message s'affiche. Le lien expire après 1 h et mène alors à E-05. |
| ACC-03 | Étant donné une invitation de rôle Secrétariat, quand l'invité ouvre le lien dans les 7 jours et définit son mot de passe, alors il arrive sur B-06 avec les droits du Secrétariat. Un lien utilisé ou expiré mène à E-05. L'invitation peut être renvoyée depuis B-43. |
| ACC-04 | Étant donné un membre désactivé avec une session ouverte, quand il fait une requête, alors elle est refusée (RLS via `membership.is_active`, sans attendre l'expiration du JWT). |
| ACC-05 | Étant donné un membre, quand il change son nom dans B-08, alors B-07 et la liste de l'équipe affichent le nouveau nom. Un changement de mot de passe exige l'ancien. |
| NOT-01 | Étant donné une nouvelle demande sur un bien sans agent, quand elle est créée, alors chaque membre avec `inquiry.process` = all reçoit un e-mail dans les 2 min. Un échec d'envoi est réessayé jusqu'à 5 fois sans bloquer la demande. |
| NOT-02 | Étant donné 2 notifications non lues, quand le membre ouvre B-09, alors elles sont en tête, la cloche affiche 2, et un clic sur l'une la marque lue et ouvre sa cible. |
| NOT-03 | Étant donné une visite programmée, quand le membre touche « Confirmer sur WhatsApp » dans B-25, alors `wa.me` s'ouvre vers le numéro du contact avec la date, l'heure, le bien et le repère. |
| TRA-01 | Étant donné un bien masqué, quand on ouvre son URL, alors E-01 s'affiche (HTTP 404) avec un lien vers la recherche. Une action sans droit renvoie E-02 (HTTP 403). `MAINTENANCE_MODE=1` affiche E-04 (HTTP 503). |
| TRA-02 | Étant donné un membre de l'agence A, quand il interroge par l'API une table de l'agence B, alors il obtient 0 ligne en lecture et une erreur en écriture. pgTAP échoue si une table de `public` n'a pas de politique. |
| TRA-03 | Étant donné le rôle `anon`, quand il interroge `property_private_location` ou `property`, alors l'accès est refusé. Seules les fonctions `public_api` répondent. Un test e2e cherche l'adresse de démo dans le HTML de P-03 et ne la trouve pas. |
| TRA-04 | Étant donné une fiche de 10 photos, quand Lighthouse mobile (Slow 4G, CPU ×4) la mesure en CI, alors LCP < 3 s, JS initial ≤ 200 Ko compressés et score ≥ 80. Sinon, le déploiement échoue. |
| TRA-05 | Étant donné une largeur de 360 px, quand on parcourt les écrans P-* du MVP, alors il n'y a aucun défilement horizontal et toutes les cibles tactiles mesurent au moins 44 px. |
| TRA-06 | Étant donné un contact créé par B-32 avec « consentement oral » coché, quand on l'enregistre, alors `consent_source = oral` et `consent_at` = maintenant. Sans case cochée, l'enregistrement est bloqué. |
| TRA-07 | Étant donné 3 vues d'IP différentes et 2 vues de la même IP dans l'heure, quand on lit `property_daily_stats` du jour, alors `views = 4`. Aucun cookie n'est posé. B-11 affiche le cumul sur 30 jours. |
| TRA-08 | Étant donné un montant de 150000 et une date du 5 déc. 2026 à 14:30 UTC, quand ils s'affichent, alors on lit « 150 000 FCFA », « 05/12/2026 » et « 14 h 30 ». |
| TRA-09 | Étant donné le dump et la copie des médias de la semaine, quand on restaure dans un projet neuf en suivant `runbooks/restauration.md`, alors le site de démo fonctionne avec ses photos en moins de 4 h. |

---

## L. Points restant ouverts

| # | Point | Qui tranche | Avant |
|---|---|---|---|
| L-1 | Fournisseur d'e-mail transactionnel : Brevo ou Resend (offre gratuite, domaine vérifiable, SMTP + API). | Thibaut | Fondation (MVP) |
| L-2 | Nom du domaine DIA (`<domaine-dia>`), dont dépendent `app.`, les sous-domaines d'agence et l'expéditeur des e-mails. | Thibaut + associé | Fondation (MVP) |
| L-3 | Listes de départ (H.11) : quartiers de Lomé, types, caractéristiques et unités. | Associé avec les 2 agences pilotes | Seed (Fondation MVP) |
| L-4 | Validation juridique : compteurs sans cookie (ADR-22), textes légaux par défaut, consentement oral, anonymisation plutôt qu'effacement. | Juriste local | Mise en production pilote (sortie MVP) |
| L-5 | Pages publiques en MUI ou en HTML + variables CSS, selon la mesure du spike (ADR-18). | Thibaut, sur la mesure | Écrans publics du MVP (après P-01/P-03) |
| L-6 | Le Gestionnaire doit-il avoir `visit.be_assigned` par défaut ? (Dans les petites agences, il fait aussi des visites ; cela gonfle la capacité en v1.) | Thibaut avec les pilotes | Écrans de visites du MVP |
| L-7 | Agrégateur SMS (prix, livraison Togocom et Moov) et indicatifs autorisés (proposé : +228 seulement). | Thibaut | Sortie v1 |
| L-8 | Fournisseur de tuiles OSM (le serveur public d'OSM interdit l'usage intensif). | Thibaut | Carte (v1) |

---

### Arbitrages entre rapports (une ligne chacun)

1. Les nouvelles exigences et les nouveaux écrans prennent les ID libres suivants, et les ID existants sont conservés (pas de renumérotation), pour ne pas casser les références.
2. Quartiers : `neighborhood` par agence, copié depuis le seed (audits 1 et 4), plutôt que `district` à l'échelle de la plateforme (audit 2) ; `city` reste à la plateforme. Ainsi B-42 reste possible au MVP.
3. Point de repère : texte libre `property.landmark_text`, pas de table `landmark` (audit 2), car c'est plus simple au MVP.
4. Mode de visite : `agency_settings.visit_booking_mode` (`contact_only` / `on_request` / `slots`), comme l'audit 2 et la décision 3, plutôt que `agency.visit_mode` (audits 1 et 4).
5. Localisation publique : colonnes dans `property` (audit 2) ; le privé est dans `property_private_location`, comme le décide DECISIONS (et non `property_location_private` de l'audit 3).
6. Clés de permission en anglais (audit 4) ; le nommage français de l'audit 2 est abandonné (règle « noms techniques en anglais »).
7. Absences : `member_absence` (la ligne pointe vers `membership`), plutôt que `agent_absence`.
8. Notifications : une seule table `notification` (statut d'envoi + `read_at`), pas de `notification_outbox` séparée (audit 3).
9. Visites au MVP : pas d'état « demandée » dans `visit` (la demande vit dans `inquiry`). B-26 crée directement une visite `assigned`. Le report (B-28) et l'affectation (B-27) restent en v1, comme le dit la décision 2, et B-26 sait modifier la date et l'agent.
10. B-09 (in-app), B-15 et B-16 passent au MVP, parce que la consigne et la décision 5 imposent l'in-app et la fraîcheur au MVP. B-58 est fusionné dans B-55.
11. Frais de visite affichés au MVP « à régler à l'agence » : le libellé du mode reste « visite gratuite sur demande » (la demande est gratuite, rien n'est payé dans DIA).
12. Paiement en espèces (audit 2, D-26) écarté : une visite programmée par un membre ne passe pas par un paiement DIA.
13. Nom de contact : il ne change plus au gré des demandes (audit 3, A3-27) ; c'est contraire à la règle du PRD, mais plus sûr sans numéro vérifié.
14. Route publique `sites/[site]` (pas `_sites`, qui n'est pas routable).
15. Photos : 10 Mo par fichier avant réduction, au lieu de 5 Mo (PRD), car la réduction se fait maintenant dans le navigateur.
16. TypeScript fixé à 5.9, à cause de la contrainte de pair `typescript <6.1` de `eslint-config-next@16.5.0`.

### Arbitrages finaux (Lara, 5 déc. 2026), intégrés en rév. 2

1. A.1 : la sortie de la v1 cite L-7 (agrégateur SMS).
2. H.3 : un bien périmé est dans le 3e groupe du tri, comme H.7.
3. F.5 : étapes terminales `won` et `lost` ; le passage automatique à `lost` part d'une étape non terminale.
4. J.7 : fréquences des tâches planifiées.
5. D.2 : toutes les valeurs d'enum sont créées dès la migration MVP.
6. A.1 : condition de sortie de la v2.
7. H.4 : toutes les variantes de photos sont produites dans le navigateur.
8. J.8 : liste fermée des 68 composants DIA.
9. J.9 : auteur et circuit de `docs/textes-mvp.md`.
10. H.10 : largeur cible par espace.
