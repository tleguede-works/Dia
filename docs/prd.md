# PRD — DIA (v0.2)

Dec 5, 2026 · @LEGUEDE Komlagan Thibaut Legrand

DIA donne à chaque agence immobilière togolaise son site d'annonces et un back-office, puis un espace agent en v1. Le pilote (1 à 2 agences en marque blanche) tourne sur le MVP.

Ce PRD dit quoi construire et pourquoi. Les ID, noms et chiffres suivent le référentiel unique (rév. 2, 5 déc. 2026). Le comment est dans Doc, les écrans dans Doc, l'ordre de réalisation dans Doc.

## Contexte et problème

L'agence de quartier à Lomé n'a pas d'outil entre « gratuit sur Facebook » et un logiciel sur mesure à plusieurs millions de FCFA.

**Constat.** Beaucoup d'agences de Lomé travaillent sans site ni outil de gestion. Leurs biens circulent sur Facebook et WhatsApp. Les demandes se perdent dans les conversations, et les visites comme les relances ne sont suivies nulle part.

**Pratiques du marché à respecter.** Une annonce typique affiche une avance et une caution en mois (souvent 10), des frais de visite (souvent 5 000 FCFA) et une commission d'un mois ([exemple d'annonce](https://www.expat.com/fr/immobilier/afrique/togo/39-maisons-a-louer/802847-tres-belle-villa-duplex-avec-piscine-a-louer-a-agbalepedo.html)).

**Concurrence.** Togohome agrège depuis 2022 les annonces d'agents agréés, sur un site, une application et WhatsApp ([CIO Mag](https://cio-mag.com/?p=44698)). Il concurrence la plateforme centrale (v3), pas le site d'agence. Des éditeurs vendent du logiciel d'agence sur mesure à Lomé pour 4 à 15 millions de FCFA ([Kolonell](https://kolonell.com/fr/blog/devis-agence-immobiliere-lome-2026), chiffres de vendeur).

**Point de départ commercial.** Deux agences ont dit vouloir la plateforme. Le parcours prévu : pilote avec 1 à 2 agences en marque blanche sur le MVP, puis financement, puis offre SaaS. Le prix n'est pas encore fixé (question ouverte).

## Objectifs, non-objectifs et métriques

Le MVP doit mettre 1 à 2 agences pilotes en production et prouver que DIA transforme plus de demandes en visites.

**Objectifs**

1. Mettre 1 à 2 agences pilotes en production sur le MVP, en marque blanche.
2. Centraliser les demandes et les visites de l'agence au lieu de les laisser dans WhatsApp.
3. Garder des annonces à jour grâce à la confirmation de disponibilité tous les 30 jours.
4. Donner aux agents, en v1, un outil de terrain assez rapide pour qu'ils l'utilisent vraiment.
5. Poser une base multi-agences réutilisable pour la plateforme centrale (v3).

**Non-objectifs (toutes versions prévues)**

- La location courte durée (nuitée, calendrier de réservation).
- Le calcul ou la déduction automatique des commissions.
- La gestion locative (loyers, contrats, cautions).
- L'API WhatsApp Business : les messages WhatsApp sont des liens préremplis que le membre envoie lui-même.
- Le remboursement automatique : l'agence rembourse elle-même et le marque dans DIA (v1).
- Une application mobile native : l'espace agent est une PWA (v1).

**Métriques de succès (3 mois après la mise en production de chaque version)**

| Métrique | Cible | Mesurable à partir de | Pourquoi |
| --- | --- | --- | --- |
| Part des biens de l'agence publiés sur DIA | ≥ 80 % | MVP | Montre que l'agence adopte l'outil |
| Demandes traitées (sorties de `new`) en moins de 24 h | ≥ 80 % | MVP (`handled_at`) | Mesure la réactivité obtenue |
| Annonces confirmées depuis moins de 30 jours | ≥ 90 % | MVP | Protège la confiance des visiteurs |
| Demandes de visite converties en visite | cible à fixer | MVP (`inquiry.status = converted`) | Mesure l'objectif principal |
| Visites effectuées avec compte rendu | ≥ 70 % | v1 (espace agent) | Mesure l'usage par les agents |

Ces cibles sont des hypothèses de départ, à ajuster avec les agences pilotes.

## Utilisateurs et rôles

Quatre types d'utilisateurs arrivent par paliers : membres (trois rôles) et visiteurs sans compte au MVP, compte visiteur en v1, propriétaire et super-admin en v2.

| Utilisateur | Compte et connexion | Ce qu'il fait | Version |
| --- | --- | --- | --- |
| Visiteur | Aucun compte au MVP. En v1 : numéro + code SMS, exigé seulement pour réserver un créneau. | Consulte les biens, envoie une demande d'information ou de visite (MVP) ; réserve, paie et gère sa visite (v1) | MVP / v1 |
| Gestionnaire (rôle `manager`) | Membre : e-mail + mot de passe, sur invitation | Tous les droits de son agence, paramètres et équipe compris | MVP |
| Secrétariat (rôle `secretary`) | Membre : e-mail + mot de passe, sur invitation | Traite les demandes, programme les visites, gère les contacts | MVP |
| Agent (rôle `agent`) | Membre : e-mail + mot de passe, sur invitation | Reçoit les demandes de ses biens et effectue les visites ; espace agent (PWA) en v1 | MVP / v1 |
| Propriétaire | Invité par l'agence, numéro + code SMS. Ce n'est pas un rôle d'agence. | Suit ses biens en lecture (v2) ; dépose des biens validés par l'agence (v3) | v2 / v3 |
| Super-admin | Équipe DIA | Crée, suspend et suit les agences par agrégats, depuis la console (v2) ; avant la v2, l'ouverture d'agence passe par un script (PLAT-04) | v2 |

Règles générales :

- Un utilisateur peut être membre de plusieurs agences, avec un rôle par agence (BO-23).
- Les trois rôles système ne sont pas modifiables. Les rôles personnalisés arrivent en v2 (BO-14).
- Les droits sont des permissions fines avec une portée « siennes » ou « toutes » (voir Rôles et permissions).
- Le propriétaire ne voit jamais le nom ni le numéro d'un visiteur. Le super-admin ne lit jamais les données métier d'une agence.

## Versions : MVP, v1, v2, v3

Le produit a quatre versions, et seulement quatre : le MVP porte le pilote, v1 ajoute la réservation payante et l'espace agent, v2 les propriétaires et la console, v3 la plateforme centrale.

| Version | Contenu | Condition de sortie |
| --- | --- | --- |
| MVP | Site public par agence ; demande d'information et demande de visite sans compte ; visites simples (date + agent, sans créneau ni paiement) ; back-office (biens, fraîcheur, catalogue, quartiers, demandes, contacts, équipe, paramètres) ; e-mail + in-app + liens WhatsApp ; ouverture d'agence par script. | Pilote en production : domaines des agences, e-mail d'envoi vérifié, restauration des sauvegardes testée, validation par le juriste (L-4), import des biens existants, critères d'acceptation MVP tous verts. Liste complète (Vercel Pro, Supabase Pro, SMTP vérifié, Sentry) : plan d'implémentation, E8. |
| v1 | Créneaux, compte visiteur par numéro + code SMS, paiement FedaPay, politique d'annulation, paiements et remboursement manuel, espace agent (PWA), absences, carte, consultation du journal, SMS. | Agrégateur SMS choisi et mesuré sur Togocom et Moov (L-7), FedaPay testé en bac à sable (VIS-07), tuiles de carte choisies. |
| v2 | Propriétaire en lecture (invité par l'agence), console plateforme, rôles personnalisés, import en libre-service, domaine propre ajouté par l'agence, modèles et préférences de notification, notification web. | La console a ouvert au moins une agence sans script ; au moins un propriétaire d'une agence pilote suit ses biens dans son espace ; un rôle personnalisé est utilisé ; tous les critères d'acceptation des exigences v2 passent. |
| v3 | Dépôt de biens par les propriétaires et validation, score « Recommandés » et personnalisation, bandeau de consentement + suivi par session, plateforme centrale (marketplace, périmètre à spécifier avant la v3). | — |

**Blocs fonctionnels par version**

| Bloc | Version | Exigences |
| --- | --- | --- |
| Fondation : isolation des agences, formats, ouverture d'agence par script | MVP | PLAT-04, TRA-02, TRA-08 |
| Accès membre, profil, choix d'agence | MVP | ACC-01 à ACC-05, BO-23 |
| Site public : accueil, recherche, fiche, galerie, contact, pages légales, menu | MVP | PUB-01 à PUB-05, PUB-08 à PUB-11, PUB-15 |
| Demande d'information | MVP | PUB-06, PUB-14, VIS-06, TRA-06 |
| Demande de visite sans compte + mode de visite | MVP | PUB-07, PUB-13, VIS-02, VIS-10 |
| Biens au back-office, mise en avant | MVP | BO-02, BO-03, BO-04 |
| Fraîcheur (30 + 15 j) | MVP | BO-05 |
| Catalogue et quartiers | MVP | BO-06, BO-19 |
| Demandes | MVP | BO-07 |
| Visites simples (liste, détail, programmer ou convertir, annuler, statut) | MVP | BO-08 |
| Contacts, dont anonymisation | MVP | BO-09, BO-20, VIS-06 |
| Équipe : inviter, désactiver, rôle par défaut | MVP | BO-11, ACC-03, ACC-04 |
| Paramètres (identité, domaine en lecture, mode de visite + frais, textes légaux) | MVP | BO-12, PUB-11 |
| Accueil, premiers pas | MVP | BO-01, BO-15 |
| Notifications e-mail + in-app + liens WhatsApp | MVP | NOT-01 à NOT-03 |
| Journal d'audit (écriture) | MVP | BO-13 |
| Statistiques agrégées sans cookie | MVP | TRA-07 |
| Pages système | MVP | TRA-01 |
| Créneaux, compte visiteur, réservation, gestion de sa visite | v1 | PUB-17, VIS-01, VIS-04, VIS-08, VIS-09, VIS-11, VIS-12, ACC-06 |
| Paiement FedaPay | v1 | VIS-03, VIS-05, VIS-07, VIS-13 |
| Paiements et remboursement manuel | v1 | BO-10 |
| Visites complètes (calendrier, affectation, report) | v1 | BO-24 |
| Absences | v1 | VIS-14 |
| Espace agent PWA | v1 | AG-01 à AG-06, AG-09 |
| Carte (cercle décalé) | v1 | PUB-12 |
| SMS visiteur | v1 | NOT-04 |
| Accueil v1, consultation du journal | v1 | BO-17, BO-18 |
| Propriétaire en lecture | v2 | PRO-01, PRO-04 à PRO-06, ACC-07 |
| Agent : biens à confirmer, relances | v2 | AG-07, AG-08 |
| Console plateforme, site suspendu | v2 | PLAT-01 à PLAT-03, PLAT-05 |
| Rôles personnalisés | v2 | BO-14 |
| Modèles et préférences de notification ; notification web | v2 | BO-16, NOT-05 |
| Import en libre-service ; domaine propre | v2 | BO-21, BO-22 |
| Dépôt et validation par les propriétaires | v3 | PRO-02, PRO-03 |
| Recommandation, consentement, suivi par session | v3 | REC-01, REC-02, PUB-16 |

TRA-03 à TRA-05 et TRA-09 s'appliquent à tous les blocs du MVP. Les écrans de chaque bloc sont dans l'inventaire des interfaces ; leur ordre de réalisation est dans le plan d'implémentation.

## Exigences

DIA compte 98 exigences : 51 au MVP, 26 en v1, 16 en v2 et 5 en v3. Priorité : Must ou Should ; « Tech » marque une exigence non fonctionnelle, sans écran propre.

### Site public (PUB)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| PUB-01 | L'accueil montre, dans cet ordre, « À la une » (au plus 6 biens mis en avant), « Nouveautés » (au plus 8 biens publiés depuis 14 jours ou moins) et une rubrique par catégorie (Location, Vente, Terrains ; au plus 8 biens), et masque toute rubrique vide. | Must | MVP |
| PUB-02 | La recherche filtre par transaction, type, ville, quartier, budget minimal et maximal, et par les caractéristiques `is_filterable`. Les filtres vivent dans l'URL. La page affiche 20 résultats. | Must | MVP |
| PUB-03 | Tris disponibles : « Recommandés » (par défaut ; règle H.7 jusqu'à la v3), « Plus récents », « Prix croissant », « Prix décroissant ». | Must | MVP |
| PUB-04 | La fiche affiche les photos, le prix et la périodicité, l'avance et la caution (en mois), la commission, les frais de visite, les caractéristiques avec icônes et la description, sans clic sur un écran de 360 px. | Must | MVP |
| PUB-05 | La localisation publique se limite à la ville, au quartier et au point de repère. Aucune carte au MVP. | Must | MVP |
| PUB-06 | La demande d'information demande le nom, le numéro WhatsApp, un e-mail facultatif, un message de 1 000 caractères au plus et une case de consentement obligatoire. | Must | MVP |
| PUB-07 | La demande de visite sans compte demande le nom, le numéro WhatsApp, le jour souhaité (aujourd'hui à J+30), le moment (matin, après-midi, indifférent), un message facultatif et le consentement. Elle crée une `inquiry` de `kind = visit_request`. | Must | MVP |
| PUB-08 | La fiche affiche au plus 4 biens similaires selon la règle H.8, sans score. | Must | MVP |
| PUB-09 | Le bouton « Contacter sur WhatsApp » ouvre `wa.me` avec un message prérempli (référence et titre du bien). Le clic est compté dans les statistiques du jour. | Should | MVP |
| PUB-10 | Le partage d'une fiche produit un aperçu (titre, photo 1200×630, prix) rendu côté serveur, sur le domaine principal de l'agence. | Should | MVP |
| PUB-11 | Chaque site porte le logo, les couleurs et les coordonnées de son agence (téléphone, WhatsApp, e-mail, adresse, horaires), sur son sous-domaine ou son domaine. Il n'affiche que les biens de cette agence. | Must | MVP |
| PUB-12 | La carte de la fiche montre un cercle de 300 m dont le centre est décalé de 100 à 250 m du point exact. Ce décalage est fixé à l'enregistrement. | Should | v1 |
| PUB-13 | L'action principale de la fiche dépend de `visit_booking_mode` : `contact_only` → « Une question » ; `on_request` → « Demander une visite » ; `slots` (v1) → « Programmer une visite ». Un bien `reserved` n'a pas d'action de visite. | Must | MVP |
| PUB-14 | Les formulaires publics sont protégés par Cloudflare Turnstile et par des limites : 5 envois par numéro et par heure, 20 par IP et par heure. | Must | MVP |
| PUB-15 | Les pages légales (mentions, confidentialité, conditions) affichent le texte de l'agence, ou à défaut le texte par défaut de la plateforme avec le nom de l'agence. | Must | MVP |
| PUB-16 | Un bandeau de consentement active le suivi par session. | Should | v3 |
| PUB-17 | Un visiteur connecté choisit un créneau libre, voit les frais et la politique d'annulation, paie si les frais sont supérieurs à 0, et reçoit sa confirmation à l'écran et par SMS. | Must | v1 |

### Visites et paiement (VIS)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| VIS-01 | L'agence définit ses heures d'ouverture aux visites par jour de la semaine, la durée d'une visite et des exceptions par date (fermeture ou horaires spéciaux). | Must | v1 |
| VIS-02 | Les frais de visite ont une valeur par défaut d'agence (`default_visit_fee`, 0 = gratuite) et une valeur facultative par bien (`property.visit_fee`). Ils sont affichés dès le MVP. Ils ne sont payés en ligne qu'à partir de la v1. | Must | MVP |
| VIS-03 | Chaque agence utilise son propre compte FedaPay. DIA n'encaisse jamais pour une agence. | Must | v1 |
| VIS-04 | Une visite en attente de paiement bloque le créneau 30 min, puis passe `expired`. | Must | v1 |
| VIS-05 | Le paiement n'est confirmé que par le webhook FedaPay vérifié ou par la réconciliation, jamais par le retour du navigateur. | Must | v1 |
| VIS-06 | Toute demande ou visite crée ou retrouve une fiche contact par agence et numéro E.164 (règle H.5). | Must | MVP |
| VIS-07 | FedaPay est testé en bac à sable avant toute mise en production. | Must | v1 |
| VIS-08 | Le visiteur gère sa visite (voir, reporter, annuler, suivre son remboursement) depuis « Mes visites » ou par un lien à jeton, valable jusqu'à la fin de la visite + 7 jours. | Must | v1 |
| VIS-09 | Un créneau n'est proposé que si la règle de capacité H.1 le permet. | Must | v1 |
| VIS-10 | Mode de visite de l'agence : `contact_only` ou `on_request` au MVP ; `slots` en v1. Valeur par défaut : `on_request`. | Must | MVP |
| VIS-11 | Réserver un créneau exige un compte visiteur, ouvert par numéro + code SMS. Naviguer et faire une demande n'en exigent pas. | Must | v1 |
| VIS-12 | La politique d'annulation (H.2) s'applique avec les valeurs figées au moment de la réservation. | Must | v1 |
| VIS-13 | Un paiement reçu pour une visite `expired` ou `cancelled` réactive la visite si le créneau est libre. Sinon, il passe `refund_due`. | Must | v1 |
| VIS-14 | Un membre déclare ses absences. Un absent ne compte pas dans la capacité. Ses visites en conflit passent `to_reassign`. | Should | v1 |

### Back-office (BO)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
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
| BO-13 | Le serveur trace dans le journal d'audit les actions sensibles : publication et dépublication, archivage, changement de rôle, désactivation, anonymisation d'un contact, changement de mode de visite. Les remboursements s'y ajoutent en v1. | Must | MVP |
| BO-14 | L'agence crée ses rôles ou duplique un rôle par défaut. Les rôles par défaut ne sont pas modifiables. | Should | v2 |
| BO-15 | La page « Premiers pas » liste les étapes d'activation (identité, mode de visite, quartiers, premier bien, inviter l'équipe) avec leur état. | Should | MVP |
| BO-16 | L'agence règle ses préférences de notification par événement et par canal, et modifie les modèles de messages. | Should | v2 |
| BO-17 | Cartes ajoutées à l'accueil en v1 : paiements à rembourser, comptes rendus manquants (visite `done` sans compte rendu après J+1), visites du jour. | Must | v1 |
| BO-18 | Le journal d'audit se consulte (liste filtrable, détail avant/après). | Should | v1 |
| BO-19 | L'agence gère sa liste de quartiers, copiée à sa création depuis la liste de départ de sa ville. Un quartier utilisé par un bien ne se supprime pas : il se désactive. | Must | MVP |
| BO-20 | Un contact peut être anonymisé à sa demande (règle H.5). | Must | MVP |
| BO-21 | L'agence importe des biens elle-même depuis un fichier CSV. | Should | v2 |
| BO-22 | L'agence ajoute un domaine propre ; DIA l'enregistre auprès de l'hébergeur et en affiche le statut. | Should | v2 |
| BO-23 | Un membre de plusieurs agences choisit l'agence sur laquelle il travaille. | Must | MVP |
| BO-24 | Visites complètes : calendrier, affectation d'un agent parmi les assignables libres, report selon H.2. | Must | v1 |

### Espace agent (AG)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| AG-01 | « Mes visites » montre aujourd'hui puis les visites à venir, avec l'heure, le bien, le quartier et le nom du contact. | Must | v1 |
| AG-02 | Le détail d'une visite montre l'adresse exacte, un lien Google Maps, un bouton d'appel et un bouton WhatsApp avec un message de confirmation prérempli. | Must | v1 |
| AG-03 | L'agent passe sa visite `done` ou `no_show`. | Must | v1 |
| AG-04 | Le compte rendu se fait en 4 touches et une note facultative : intérêt, objections, suite, note. | Must | v1 |
| AG-05 | Le compte rendu met à jour l'étape du contact (F.5). | Must | v1 |
| AG-06 | L'agent reçoit une notification e-mail + in-app à chaque affectation. | Must | v1 |
| AG-07 | « Mes contacts à relancer » liste les contacts dont la date de relance est atteinte. | Should | v2 |
| AG-08 | L'agent confirme la disponibilité de ses biens depuis l'espace agent. | Should | v2 |
| AG-09 | L'espace agent est installable (PWA) et affiche un état hors-ligne. | Must | v1 |

### Propriétaire (PRO)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| PRO-01 | Le propriétaire est invité par l'agence (lien par SMS ou WhatsApp) et s'inscrit par numéro + code. Il n'y a pas d'ouverture de compte spontanée. | Must | v2 |
| PRO-02 | Le propriétaire dépose un bien (mêmes étapes que BO-02, champs réduits), qui passe `pending_review`. | Must | v3 |
| PRO-03 | L'agence publie un bien déposé, demande une correction ou le refuse avec un motif. | Must | v3 |
| PRO-04 | Le propriétaire voit la liste de ses biens avec leur statut et l'indicateur « masqué ». | Must | v2 |
| PRO-05 | Par bien, le propriétaire voit les vues, les demandes, le nombre et les dates de visites, sans nom ni numéro de visiteur. | Should | v2 |
| PRO-06 | Le propriétaire confirme la disponibilité de son bien sur demande. | Should | v2 |

### Plateforme (PLAT) et recommandation (REC)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| PLAT-01 | Le super-admin crée une agence depuis la console : nom, préfixe de référence, sous-domaine, premier gestionnaire invité. | Must | v2 |
| PLAT-02 | Le super-admin suspend ou réactive une agence. Le site d'une agence suspendue affiche la page « Site suspendu ». | Must | v2 |
| PLAT-03 | Le super-admin voit l'état de chaque agence (dernière activité, nombre de biens, de demandes et de visites), par agrégats uniquement. | Should | v2 |
| PLAT-04 | Avant la console, le script `scripts/create-agency.ts` crée l'agence, son domaine, ses réglages et son catalogue de départ, puis envoie l'invitation du premier gestionnaire. | Must | MVP |
| PLAT-05 | Les réglages de la plateforme (fournisseurs, textes légaux par défaut, maintenance) se règlent dans la console. | Should | v2 |
| REC-01 | Le tri « Recommandés » utilise un score pondéré (mise en avant, nouveauté, qualité, popularité, malus de fraîcheur), avec des poids réglables sans déploiement. | Should | v3 |
| REC-02 | Les rubriques et les biens similaires sont personnalisés selon le suivi par session consenti. | Should | v3 |

### Comptes (ACC), notifications (NOT), transverse (TRA)

| ID | Exigence | Priorité | Version |
| --- | --- | --- | --- |
| ACC-01 | Le membre se connecte par e-mail et mot de passe sur `app.<domaine-dia>`. Le message d'échec ne dit pas si l'e-mail existe. | Must | MVP |
| ACC-02 | « Mot de passe oublié » envoie un lien valable 1 h. Le message de confirmation est le même que l'adresse existe ou non. | Must | MVP |
| ACC-03 | Une invitation est valable 7 jours. L'invité définit son mot de passe et arrive dans son agence. | Must | MVP |
| ACC-04 | Un membre désactivé perd l'accès à sa requête suivante. Son historique reste. Ses visites à venir passent `to_reassign`. | Must | MVP |
| ACC-05 | Le membre consulte et modifie son profil (nom, téléphone) et son mot de passe. | Must | MVP |
| ACC-06 | Le visiteur consulte et modifie son profil (nom, e-mail facultatif). | Should | v1 |
| ACC-07 | Le propriétaire se connecte par numéro + code SMS. | Must | v2 |
| NOT-01 | Les e-mails du MVP partent selon la matrice de notifications : invitation, réinitialisation, nouvelle demande, visite programmée ou annulée, bien à confirmer, bien masqué, visite à réaffecter. | Must | MVP |
| NOT-02 | Le centre de notifications in-app (cloche) liste les notifications du membre, non lues d'abord. | Must | MVP |
| NOT-03 | Des liens WhatsApp préremplis, que le membre envoie lui-même, existent dans la demande (réponse) et dans la visite (confirmation, annulation). | Must | MVP |
| NOT-04 | Le visiteur reçoit des SMS : code, confirmation, rappel la veille à 18 h, report, annulation, remboursement. | Must | v1 |
| NOT-05 | Le membre reçoit des notifications web s'il les autorise (PWA installée sur iPhone). | Should | v2 |
| TRA-01 | Pages système : 404, 403, 500, maintenance, lien expiré. | Must | MVP |
| TRA-02 | Isolation : une agence ne lit ni n'écrit jamais les données d'une autre. Chaque table est protégée par une politique d'accès, et un test automatique échoue si une table n'en a pas. | Must (Tech) | MVP |
| TRA-03 | L'adresse exacte et le GPS exact ne sont jamais envoyés au navigateur public. | Must (Tech) | MVP |
| TRA-04 | Budget de performance de la fiche d'un bien : LCP < 3 s et JS initial ≤ 200 Ko compressés (Lighthouse mobile, Slow 4G, CPU ×4), score Performance ≥ 80. | Must (Tech) | MVP |
| TRA-05 | Toutes les pages publiques et l'espace agent sont conçus pour 360 px, sans défilement horizontal, avec des cibles tactiles ≥ 44 px. | Must (Tech) | MVP |
| TRA-06 | Le consentement est enregistré avec sa date et sa source (`consent_at`, `consent_source`). | Must | MVP |
| TRA-07 | Les vues, demandes et clics WhatsApp sont comptés en compteurs journaliers par bien, sans cookie ni identifiant de session, et affichés sur la fiche du bien au back-office (30 derniers jours). | Should | MVP |
| TRA-08 | Formats : fuseau `Africa/Lome`, FCFA entiers, numéros E.164, dates en français (H.10). | Must (Tech) | MVP |
| TRA-09 | Sauvegardes : base sauvegardée chaque jour, plus chaque semaine une copie de la base et des médias hors de l'hébergeur de données. La restauration est testée avant le pilote. | Must (Tech) | MVP |

## Règles métier chiffrées

Chaque règle porte un numéro H.n que citent les exigences. Les heures sont celles de Lomé (UTC+0).

### H.1 Capacité des créneaux (v1, VIS-09)

Un créneau de `visit_duration_min` minutes, qui commence à l'heure s, est proposé pour un bien si les trois conditions sont vraies :

1. s est dans une plage d'ouverture du jour, hors date fermée, au moins 2 h après maintenant (`min_notice_hours`) et au plus 14 jours après (`booking_horizon_days`).
2. Aucune visite active du bien ne chevauche le créneau.
3. N < A. N = visites actives de l'agence qui chevauchent le créneau, affectées ou non. A = membres actifs pouvant recevoir des visites (`visit.be_assigned`), sans absence qui chevauche.

Les agents déjà en visite sont déjà comptés dans N : on ne les soustrait pas de A. Exemple : 3 agents, 2 visites à 10 h → 2 < 3, le créneau reste proposé. La vérification et la réservation sont atomiques : deux visiteurs ne réservent jamais la même place.

### H.2 Annulation, report, remboursement (v1, VIS-12)

Les frais, le délai d'annulation (24 h par défaut) et la politique tardive (`keep` par défaut) sont figés sur la visite à la réservation. Une annulation est « à temps » si elle a lieu au moins `cancel_deadline_hours` avant le début.

| Cas | Résultat |
| --- | --- |
| Le visiteur annule à temps | Un report est proposé d'abord (s'il n'en a pas encore fait). S'il confirme l'annulation : remboursement intégral (`refund_due`). |
| Le visiteur annule en retard, ou `no_show` | `late_policy = keep` → frais conservés ; `refund` → `refund_due`. |
| Le visiteur demande un report après le délai | Refusé. Il peut seulement annuler. |
| Report par le visiteur | 1 au plus par visite, avant le délai, vers un créneau libre (H.1). |
| L'agence reporte | Ne compte pas dans la limite. SMS au visiteur avec le lien de sa visite, qui permet d'annuler avec remboursement intégral quel que soit le délai. |
| L'agence annule (agence, agent absent, bien indisponible) | Remboursement intégral obligatoire (`refund_due`). SMS au visiteur. |
| Paiement échoué ou expiré | Visite `expired`, créneau libéré, aucun remboursement (rien d'encaissé). |
| Visite programmée par un membre | Aucun paiement en ligne. Les frais éventuels se règlent hors de DIA. |

L'agence rembourse elle-même, puis marque le paiement `refunded` avec une référence. Le visiteur voit ce statut sur sa visite.

### H.3 Fraîcheur (MVP, BO-05)

| Moment | Effet |
| --- | --- |
| Publication | La date de confirmation de disponibilité prend la date de publication. |
| J+30 sans confirmation (périmé) | Le bien passe dans le 3e groupe du tri (H.7). Une seule notification part. |
| J+45 sans confirmation (masqué) | Le bien n'est plus visible ; son URL publique renvoie 404. Une seule notification part. Les visites sont gardées. |
| Confirmation | Le compteur repart de zéro, même sur un bien masqué (`published` ou `reserved`). |

Le contrôle tourne chaque jour à 06:00. Le statut du bien ne change jamais : « périmé » et « masqué » sont calculés.

### H.4 Photos (MVP)

| Règle | Valeur |
| --- | --- |
| Minimum pour publier | `min_photos`, 3 par défaut, réglable de 1 à 10 |
| Maximum par bien | 30 |
| Fichier accepté | JPEG, PNG ou WebP ; 10 Mo au plus avant réduction |
| Tailles produites | toutes produites dans le navigateur avant l'envoi : liste 480 px de large ; fiche 1280 px ; aperçu de partage 1200×630 (couverture seulement). L'original n'est pas conservé. |
| Couverture | exactement 1 par bien |
| Suppression sous le minimum | refusée sur un bien `published` ou `reserved` |
| Erreur | un message par fichier, sans perdre le formulaire |

### H.5 Dédoublonnage et anonymisation des contacts (MVP)

- Un contact est unique par agence et par numéro E.164 (indicatif +228 par défaut). Un même numéro peut exister dans deux agences.
- Le nom saisi est gardé sur chaque demande. Le nom du contact est fixé à sa création. Il ne change ensuite que par une modification manuelle au back-office (tracée dans l'historique) ou, en v1, par le nom d'un compte vérifié par code. Raison : au MVP, le numéro n'est pas vérifié.
- Un nouvel e-mail ne remplit celui du contact que s'il est vide.
- L'anonymisation est irréversible. Le nom devient « Contact supprimé ». Le numéro, l'e-mail et le consentement sont effacés, ainsi que le nom saisi et le message des demandes liées et les notes de l'historique. Les visites et les paiements sont gardés. L'action est tracée dans le journal d'audit.

### H.6 Mise en avant (MVP, BO-04)

- Active si `featured_until` est aujourd'hui ou plus tard, jusqu'à 23:59:59 ce jour-là.
- Au plus `max_featured` biens actifs à la fois (6 par défaut, réglable de 0 à 20). Le 7e est refusé avec un message.
- Effet seulement si le bien est visible et non périmé. Un bien mis en avant mais périmé est classé avec les périmés.

### H.7 Tri « Recommandés » jusqu'à la v3 (PUB-03)

1. Biens mis en avant actifs et non périmés.
2. Autres biens non périmés.
3. Biens périmés (J+30 à J+45).

Dans chaque groupe : du plus récemment publié au plus ancien. Le score pondéré (REC-01) arrive en v3.

### H.8 Biens similaires (MVP, PUB-08)

- Candidats : biens visibles de la même agence, hors le bien affiché.
- Critères stricts : même transaction, même type, même quartier, prix à ±25 % (équivalent mensuel pour une location, prix pour une vente).
- Moins de 4 résultats → on élargit dans cet ordre : même ville au lieu du quartier ; puis tout type ; puis sans fourchette de prix.
- Tri du plus récemment publié au plus ancien. 4 biens au plus.

### H.9 Bien devenu indisponible (MVP)

Déclencheur : un bien `published` ou `reserved` passe `rented`, `sold`, `draft` ou `archived`. Le masquage automatique (J+45) ne déclenche pas cette règle.

| Effet | Version |
| --- | --- |
| Les visites actives à venir du bien passent `cancelled` (par le système, motif « bien indisponible »). | MVP |
| Notification in-app + e-mail à l'agent de chaque visite et aux membres qui affectent les visites. | MVP |
| Le détail de la visite propose un lien WhatsApp d'excuse prérempli, avec le lien d'une recherche sur le même type et le même quartier. | MVP |
| Les demandes `new` ou `qualified` du bien restent ouvertes. | MVP |
| Paiements `paid` → `refund_due` ; `pending` → `expired`. | v1 |
| SMS au visiteur avec le lien des biens similaires. | v1 |

### H.10 Formats et limites

| Sujet | Règle |
| --- | --- |
| Fuseau | Affichage `Africa/Lome` (UTC+0, sans heure d'été). |
| Monnaie | FCFA entiers, sans décimales. Affichage « 150 000 FCFA ». |
| Téléphones | Saisie avec sélecteur d'indicatif, +228 présélectionné. Affichage « +228 90 00 00 00 ». Stockage E.164. |
| Dates | « 05/12/2026 » ; forme longue « vendredi 5 décembre 2026 » ; heures « 14 h 30 ». |
| Référence d'un bien | Préfixe de l'agence + numéro sur 4 chiffres (ex. `IMM-0042`), attribuée à la création, jamais réutilisée. |
| URL d'un bien | `/biens/{reference}/{slug}` ; un slug différent redirige vers le bon. |
| Listes | 20 par page (site public et back-office). |
| Textes | nom 2 à 80 caractères ; message 1 000 ; titre 120 ; description 5 000. |
| Anti-spam | Turnstile + 5 envois par numéro par heure + 20 par IP par heure. Au-delà : « Trop de demandes, réessayez dans une heure. » |
| Délai de réponse annoncé au visiteur | `response_delay_hours`, 24 h par défaut. |
| Durée des liens | invitation 7 j ; réinitialisation 1 h ; lien de gestion d'une visite : fin de la visite + 7 j. |
| Domaine inconnu | Page 404 de la plateforme. |
| Largeur cible | Site public, compte visiteur et espace agent conçus d'abord pour 360 px. Back-office, console et espace propriétaire conçus pour ordinateur à partir de 1280 px, utilisables jusqu'à 360 px (navigation basse sur mobile). |

### H.11 Listes de départ (à valider : L-3)

- Villes : Lomé.
- Quartiers de Lomé : Adakpamé, Adidogomé, Agbalépédo, Agoè, Akodésséwa, Amoutivé, Avédji, Baguida, Bè, Bè-Kpota, Cacavéli, Djidjolé, Hédzranawoé, Kégué, Kodjoviakopé, Légbassito, Lomé II, Nyékonakpoè, Sagbado, Tokoin, Totsi, Zanguéra.
- Types de biens : Appartement, Chambre-salon, Studio, Maison, Villa, Terrain, Bureau, Boutique, Entrepôt.
- Caractéristiques : Chambres (nombre), Salles de bain (nombre), Salons (nombre), Surface habitable (nombre, m²), Surface du terrain (nombre, m²), Meublé, Cuisine interne, Douche interne, Compteur électrique personnel, Eau courante, Climatisation, Parking, Gardien, Clôture (oui/non), Titre foncier (oui/non, catégorie documents).

## Machines à états (résumé)

Cinq objets ont un cycle de vie : bien, demande, visite, paiement et contact. Chaque tableau donne les états et leurs sorties ; (T) marque un état terminal. Les transitions détaillées et leurs déclencheurs sont dans le référentiel (section F, docs/referentiel.md).

### F.1 Bien (`property.status`)

| État | Sorties possibles (qui déclenche) | Version |
| --- | --- | --- |
| `draft` (brouillon) | → `published` (`property.publish`, si prix, au moins `min_photos` photos, une couverture, un type, une transaction, une ville et un quartier) ; → `archived` | MVP |
| `published` (publié) | → `reserved` ; → `rented` (location) ou `sold` (vente) ; → `draft` (dépublier) ; → `archived` | MVP |
| `reserved` (réservé) | → `published` ; → `rented` ou `sold` ; → `draft` ; → `archived`. Visible avec le badge « Réservé », sans nouvelle demande de visite. | MVP |
| `rented` (loué), `sold` (vendu) | → `published` (de nouveau libre, disponibilité reconfirmée) ; → `archived` | MVP |
| `archived` (archivé) | → `draft` | MVP |
| `pending_review` (en validation) | → `published`, `changes_requested` ou `rejected` (`property.review`, motif obligatoire pour les deux derniers) | v3 |
| `changes_requested` (correction demandée) | → `pending_review` (le propriétaire corrige) | v3 |
| `rejected` (refusé) (T) | — | v3 |

Visible au public = `published` ou `reserved`, confirmé depuis 45 jours ou moins, agence active. Passer de `published` ou `reserved` à `rented`, `sold`, `draft` ou `archived` déclenche H.9.

### F.2 Demande (`inquiry.status`, MVP)

| État | Sorties possibles (qui déclenche) |
| --- | --- |
| `new` (nouvelle) | → `qualified` ; → `refused` (motif obligatoire) ; → `closed` ; → `converted` (visite créée) |
| `qualified` (qualifiée) | → `refused` ; → `closed` ; → `converted` |
| `refused` (refusée), `closed` (close), `converted` (convertie) (T) | — |

La première sortie de `new` date le traitement : c'est la base de la métrique « traitées en moins de 24 h ».

### F.3 Visite (`visit.status`)

| État | Sorties possibles (qui déclenche) | Version |
| --- | --- | --- |
| `assigned` (affectée) | → `done` ou `no_show` (après l'heure de début) ; → `to_reassign` (membre désactivé ; absence en v1) ; → `assigned` (autre agent ou autre date) ; → `cancelled` | MVP |
| `to_reassign` (à réaffecter) | → `assigned` ; → `cancelled` | MVP |
| `done` (effectuée), `no_show` (client absent), `cancelled` (annulée, motif obligatoire) (T) | — | MVP |
| `pending_payment` (en attente de paiement) | → `confirmed` (paiement confirmé) ; → `expired` (30 min sans paiement, ou paiement refusé) ; → `cancelled` | v1 |
| `confirmed` (confirmée) | → `assigned` (affectation) ; → `cancelled` | v1 |
| `expired` (expirée) (T, sauf paiement tardif) | → `confirmed` si un paiement tardif arrive et que le créneau est libre (VIS-13) | v1 |

Une réservation gratuite crée directement une visite `confirmed`. Un report garde l'état et change la date.

### F.4 Paiement (`payment.status`, v1)

| État | Sorties possibles (qui déclenche) |
| --- | --- |
| `pending` (en attente) | → `paid` (webhook vérifié ou réconciliation) ; → `failed` (refusé) ; → `expired` (30 min, en même temps que la visite) |
| `paid` (payé) | → `refund_due` (annulation qui donne droit au remboursement, paiement tardif sans créneau, bien indisponible) |
| `refund_due` (à rembourser) | → `refunded` (marqué par l'agence, référence obligatoire) |
| `failed`, `expired`, `refunded` (T) | — (un paiement reçu sur une transaction `expired` passe `paid`, puis VIS-13 s'applique) |

### F.5 Contact (`contact.stage`)

| Étape | Sorties possibles (qui déclenche) | Version |
| --- | --- | --- |
| `new` (nouveau) | → `visit_scheduled` (une visite passe `assigned` ou `confirmed`) | MVP |
| `visit_scheduled` (visite programmée) | → `visited` (une visite passe `done`) ; → `new` (toutes ses visites actives annulées, expirées ou `no_show`) | MVP |
| `visited` (visité) | → `negotiating` (compte rendu « négociation » ou « dossier ») | v1 |
| `negotiating` (en négociation) | → `lost` (compte rendu « abandon » sans autre visite active) | v1 |
| `won` (conclu), `lost` (perdu) (T ; lost se rouvre) | → `new` depuis `lost` (nouvelle demande) ; → `visit_scheduled` depuis `lost` | MVP |

À tout moment, un membre peut passer le contact `won` ou `lost` à la main (MVP). `won` ne change jamais automatiquement. Chaque changement d'étape est inscrit dans l'historique du contact.

En v1, un compte rendu « abandon » passe le contact `lost` depuis toute étape non terminale, s'il n'a aucune autre visite active.

Étapes terminales : `won` et `lost`. Le passage automatique à `lost` ne part que d'une étape non terminale (`new`, `visit_scheduled`, `visited`, `negotiating`). `lost` ne se rouvre que par une nouvelle demande ou une nouvelle visite.

## Rôles et permissions

Trois rôles système fixes portent des permissions fines ; le propriétaire et le super-admin ne sont pas des rôles d'agence.

### G.1 Rôles

- Rôles système, non modifiables : `manager` (Gestionnaire), `secretary` (Secrétariat), `agent` (Agent).
- Propriétaire (v2) : lié à ses biens, pas un rôle. Il voit ses biens et leurs statistiques, jamais directement les demandes, les visites ni les contacts.
- Super-admin (v2) : équipe DIA. Il n'accède qu'à la console, par agrégats. Il ne lit jamais les données métier d'une agence ni ses clés FedaPay.
- Un utilisateur peut être membre de plusieurs agences, avec un rôle par agence (BO-23).
- Rôles personnalisés, créés par copie d'un rôle système : v2 (BO-14).

### G.2 Permissions × rôles

`all` = toutes, `own` = siennes (G.3), `—` = aucune, `oui` = droit sans portée. Les destinataires des notifications sont désignés par permission, jamais par nom de rôle.

| Permission | Gestionnaire | Secrétariat | Agent | Version |
| --- | --- | --- | --- | --- |
| `property.read` | all | all | all | MVP |
| `property.create` | all | all | — | MVP |
| `property.update` | all | all | — | MVP |
| `property.publish` | all | — | — | MVP |
| `property.archive` | all | — | — | MVP |
| `property.feature` | all | — | — | MVP |
| `property.confirm` | all | all | own | MVP |
| `property.exact_address` | all | all | own | MVP |
| `catalog.manage` | all | — | — | MVP |
| `inquiry.read` | all | all | own | MVP |
| `inquiry.process` | all | all | own | MVP |
| `visit.read` | all | all | own | MVP |
| `visit.create` | all | all | — | MVP |
| `visit.assign` | all | all | — | MVP |
| `visit.cancel` | all | all | — | MVP |
| `visit.update_status` | all | all | own | MVP |
| `visit.be_assigned` | — | — | oui | MVP |
| `contact.read` | all | all | own | MVP |
| `contact.create` | all | all | — | MVP |
| `contact.update` | all | all | — | MVP |
| `contact.delete` (anonymiser) | all | — | — | MVP |
| `team.manage` | all | — | — | MVP |
| `settings.manage` | all | — | — | MVP |
| `visit.reschedule` | all | all | — | v1 |
| `visit.report` | all | — | own | v1 |
| `absence.manage` | all | all | own | v1 |
| `payment.read` | all | all | — | v1 |
| `payment.mark_refunded` | all | — | — | v1 |
| `audit.read` | all | — | — | v1 |
| `owner.manage` | all | all | — | v2 |
| `role.manage` | all | — | — | v2 |
| `notification_settings.manage` | all | — | — | v2 |
| `property.import` | all | — | — | v2 |
| `property.review` | all | — | — | v3 |

L'Agent traite les demandes de ses biens (`own`), car les alertes de ses biens lui arrivent ; il ne les convertit pas en visite. Le Secrétariat marque les visites effectuées (`all`), car au MVP il n'y a pas d'espace agent.

### G.3 Définition de « siennes » (`own`)

| Objet | « Siennes » = |
| --- | --- |
| Bien (confirmer) | je suis l'agent du bien |
| Bien (adresse exacte) | je suis l'agent du bien, ou une visite active ou effectuée de ce bien m'est affectée, entre 24 h avant et 24 h après son début |
| Demande | elle porte sur un bien dont je suis l'agent |
| Visite (lire, statut, compte rendu) | elle m'est affectée |
| Contact | une de ses visites m'est affectée, ou une de ses demandes porte sur un bien dont je suis l'agent |
| Absence | c'est la mienne |

Le serveur revérifie la permission de toute action sensible : publication, archivage, changement de rôle, désactivation, anonymisation, remboursement. L'interface masque ce qui est interdit ; un appel direct interdit renvoie 403.

## Matrice de notifications

Au MVP, DIA prévient les membres par e-mail et in-app, et le contact par un lien WhatsApp prérempli que le membre envoie lui-même. Le SMS arrive en v1, la notification web en v2.

Un visiteur n'a ni e-mail ni in-app. Un échec d'envoi ne bloque jamais l'action qui l'a causé. Les numéros I-n sont cités par les critères d'acceptation.

| # | Événement | Destinataire | Canal | Version |
| --- | --- | --- | --- | --- |
| 1 | Invitation d'un membre | personne invitée | e-mail | MVP |
| 2 | Réinitialisation du mot de passe | utilisateur | e-mail | MVP |
| 3 | Nouvelle demande (information ou visite) | agent du bien, s'il est actif et a `inquiry.read` ; sinon les membres avec `inquiry.process` = all | e-mail + in-app | MVP |
| 4 | Réponse à une demande | contact | lien WhatsApp | MVP |
| 5 | Visite programmée ou modifiée | agent de la visite | e-mail + in-app | MVP |
| 5b | idem | contact | lien WhatsApp ; SMS (v1) | MVP / v1 |
| 6 | Visite annulée | agent de la visite + membres avec `visit.assign` | e-mail + in-app | MVP |
| 6b | idem | contact | lien WhatsApp ; SMS (v1) | MVP / v1 |
| 7 | Visite à réaffecter (membre désactivé ; absence en v1) | membres avec `visit.assign` | e-mail + in-app | MVP |
| 8 | Membre désactivé | membres avec `team.manage` | in-app | MVP |
| 9 | Disponibilité à confirmer (J+30) | agent du bien, s'il a `property.confirm` ; sinon les membres avec `property.confirm` = all | e-mail + in-app | MVP |
| 10 | Bien masqué (J+45) | les mêmes que le 9, + membres avec `property.publish` | e-mail + in-app | MVP |
| 11 | Bien devenu indisponible avec visites | voir H.9 | in-app + e-mail ; WhatsApp ; SMS (v1) | MVP / v1 |
| 12 | Code de connexion (visiteur, propriétaire) | utilisateur | SMS | v1 / v2 |
| 13 | Réservation confirmée (payée ou gratuite) | visiteur | écran de confirmation + SMS (avec le lien de sa visite) | v1 |
| 13b | idem | membres avec `visit.assign` | e-mail + in-app | v1 |
| 14 | Visite affectée | agent | e-mail + in-app (+ web en v2) ; lien WhatsApp vers le visiteur | v1 |
| 15 | Rappel la veille à 18:00 | visiteur | SMS | v1 |
| 15b | idem | agent | e-mail + in-app | v1 |
| 16 | Visite reportée | visiteur | SMS | v1 |
| 16b | idem | agent + membres avec `visit.assign` | e-mail + in-app | v1 |
| 17 | Paiement échoué ou expiré | visiteur | écran seulement | v1 |
| 18 | Remboursement à faire (dont VIS-13) | membres avec `payment.mark_refunded` | e-mail + in-app | v1 |
| 18b | idem | visiteur | SMS « remboursement en cours » | v1 |
| 19 | Remboursement effectué | visiteur | SMS | v1 |
| 20 | Aucune confirmation FedaPay 15 min après une transaction | membres avec `settings.manage` + alerte technique | e-mail | v1 |
| 21 | Compte rendu déposé | membres avec `visit.report` = all | in-app | v1 |
| 22 | Compte rendu manquant (J+1 après `done`) | agent de la visite | e-mail + in-app | v1 |
| 23 | Plafond mensuel de SMS atteint à 80 % | super-admin | e-mail | v1 |
| 24 | Invitation d'un propriétaire | propriétaire | SMS ou lien WhatsApp | v2 |
| 25 | Disponibilité à confirmer (propriétaire) | propriétaire | SMS | v2 |
| 26 | Agence suspendue ou réactivée | membres avec `settings.manage` | e-mail | v2 |
| 27 | Bien déposé à valider | membres avec `property.review` | e-mail + in-app | v3 |
| 28 | Correction demandée, bien publié ou refusé | propriétaire | SMS | v3 |

## Critères d'acceptation (exigences MVP)

Les 51 exigences du MVP ont chacune un critère au format Étant donné / Quand / Alors. Les codes d'écran (P-, B-, E-) renvoient à l'inventaire des interfaces ; I-n renvoie à la matrice de notifications.

### Site public, visites et back-office

| ID | Critère |
| --- | --- |
| PUB-01 | Étant donné une agence avec 3 biens mis en avant actifs et 10 biens publiés, quand un visiteur ouvre `/`, alors « À la une » montre les 3 biens mis en avant. « Nouveautés » en montre au plus 8, publiés depuis 14 jours ou moins, du plus récent au plus ancien. Une rubrique vide n'apparaît pas. Une agence sans bien affiche un état vide avec ses coordonnées et un bouton WhatsApp. |
| PUB-02 | Étant donné des biens de plusieurs quartiers, quand le visiteur filtre location + Agoè + budget max 100 000, alors seuls les biens visibles qui remplissent ces 3 critères s'affichent, 20 par page. L'URL copiée redonne le même résultat. Une caractéristique non filtrable n'apparaît pas dans les filtres. |
| PUB-03 | Étant donné un bien mis en avant, un bien confirmé il y a 10 jours et un bien confirmé il y a 35 jours, quand la liste s'affiche avec le tri par défaut, alors l'ordre est : mis en avant, confirmé à 10 j, confirmé à 35 j. « Prix croissant » trie par prix. |
| PUB-04 | Étant donné un bien publié, quand sa fiche s'ouvre sur un écran de 360 px, alors le prix, la périodicité, l'avance, la caution, la commission et les frais de visite sont visibles sans clic ni défilement horizontal. |
| PUB-05 | Étant donné un bien avec une adresse privée, quand on inspecte le HTML et les réponses réseau de P-03, alors seuls la ville, le quartier et le repère y figurent. L'adresse et les notes d'accès n'y sont jamais. Aucune carte n'est affichée. |
| PUB-06 | Étant donné un formulaire valide (nom, numéro, message, consentement coché), quand le visiteur l'envoie, alors une demande `information` / `new` est créée, le contact est créé ou retrouvé par E.164, P-06 annonce le délai de réponse et les destinataires de I-3 reçoivent un e-mail et une notification in-app. Si le consentement n'est pas coché ou le numéro est invalide, rien n'est créé et l'erreur s'affiche sous le champ. |
| PUB-07 | Étant donné une agence en `on_request`, quand le visiteur envoie nom, WhatsApp, jour (J à J+30), moment et consentement, alors une demande `visit_request` apparaît dans B-20 avec le badge « Visite », P-11 annonce le délai et aucun SMS n'est envoyé. Un jour passé ou au-delà de J+30 est refusé. |
| PUB-08 | Étant donné un bien affiché, quand la fiche s'affiche, alors au plus 4 biens similaires apparaissent selon H.8, jamais le bien lui-même, et l'élargissement suit l'ordre quartier → type → prix. |
| PUB-09 | Étant donné une agence avec un WhatsApp, quand le visiteur touche « Contacter sur WhatsApp », alors `wa.me/228…?text=` s'ouvre avec la référence et le titre, et le compteur de clics WhatsApp du jour augmente de 1. |
| PUB-10 | Étant donné l'URL d'une fiche, quand on la colle dans WhatsApp, alors l'aperçu montre le titre, la photo de partage et le prix, avec des URL absolues sur le domaine principal. |
| PUB-11 | Étant donné les agences A et B, quand on ouvre le site de A puis celui de B, alors chacun montre son logo, ses couleurs, ses coordonnées et seulement ses biens. Un hôte inconnu affiche E-01 (404). |
| PUB-13 | Étant donné une agence en `contact_only`, quand une fiche s'ouvre, alors « Demander une visite » est absent et l'action principale est « Une question ». En `on_request`, c'est « Demander une visite ». Un bien `reserved` n'a pas d'action de visite et porte le badge « Réservé ». |
| PUB-14 | Étant donné 5 envois avec le même numéro dans l'heure, quand un 6e est envoyé, alors il est refusé avec le message H.10. Sans jeton Turnstile valide, l'envoi est refusé. |
| PUB-15 | Étant donné une agence sans texte saisi, quand on ouvre `/legal/privacy`, alors le texte par défaut s'affiche avec le nom de l'agence. Après saisie dans B-56, c'est le texte de l'agence qui s'affiche. |
| VIS-02 | Étant donné un défaut d'agence à 5 000 et un bien sans frais propres, quand la fiche s'affiche, alors on lit « Frais de visite : 5 000 FCFA (à régler à l'agence) ». Avec des frais du bien à 0 : « Visite gratuite ». |
| VIS-06 | Étant donné deux demandes avec `+22890000000` et `90 00 00 00`, quand elles arrivent, alors une seule fiche contact existe, avec 2 demandes, et le nom du contact reste celui de la première (le second nom reste sur sa demande). |
| VIS-10 | Étant donné un gestionnaire dans B-55, quand il choisit un mode, alors seuls `contact_only` et `on_request` sont proposés au MVP. Le changement est tracé dans le journal d'audit et visible sur le site après au plus 1 min. |
| BO-01 | Étant donné 3 demandes `new` et 1 visite `to_reassign`, quand un membre avec `inquiry.read` = all et `visit.assign` ouvre B-06, alors il voit les compteurs 3 et 1. Un Agent ne voit que les demandes de ses biens. |
| BO-02 | Étant donné un membre avec `property.create`, quand il ferme l'assistant à l'étape 3, alors le brouillon est gardé. Avec moins de `min_photos` photos, « Publier » est désactivé et un message dit combien il en manque. |
| BO-03 | Étant donné un bien `published`, quand un membre avec `property.archive` l'archive, alors son URL publique renvoie E-01 dans la minute. Un membre sans `property.publish` ne voit pas « Publier », et l'appel direct à l'action renvoie 403. |
| BO-04 | Étant donné un bien mis en avant jusqu'au 10/12/2026, quand il est 00:00 le 11/12/2026 à Lomé, alors il n'est plus dans « À la une ». Un 7e bien mis en avant est refusé si `max_featured = 6`. |
| BO-05 | Étant donné un bien confirmé il y a 31 jours, quand le contrôle de 06:00 tourne, alors une seule notification I-9 part et le bien apparaît dans B-15. À 46 jours, il disparaît du site et I-10 part. Après une confirmation dans B-16, il réapparaît immédiatement. |
| BO-06 | Étant donné une agence créée par le script, quand le gestionnaire ouvre B-37 et B-39, alors il voit le catalogue de départ et peut ajouter un type invisible des autres agences. Un élément utilisé ne se supprime pas : il se désactive. |
| BO-07 | Étant donné une demande `new`, quand le secrétariat la refuse sans motif, alors c'est bloqué. Avec un motif, elle passe `refused` et sa date de traitement est remplie. Quand il la convertit dans B-26, elle passe `converted`, liée à la visite. |
| BO-08 | Étant donné une demande de visite, quand le secrétariat la convertit (date, heure, agent), alors une visite `assigned` est créée, le contact passe `visit_scheduled`, l'agent reçoit I-5 et B-25 propose le lien WhatsApp de confirmation. Après l'heure, « Effectuée » (B-67) la passe `done` et le contact `visited`. Avant l'heure, B-67 est refusé. |
| BO-09 | Étant donné une fiche contact, quand un membre passe l'étape à `lost` avec une note, alors l'étape, la note, l'auteur et la date apparaissent dans l'historique. |
| BO-11 | Étant donné un gestionnaire, quand il désactive un membre, alors la requête suivante de ce membre est refusée, ses visites à venir passent `to_reassign` et I-7 part. Il ne peut pas désactiver le dernier gestionnaire actif. |
| BO-12 | Étant donné un gestionnaire, quand il change la couleur principale (B-53), alors le site l'affiche après au plus 1 min. Une couleur de contraste < 4,5:1 est refusée. B-54 affiche le domaine sans permettre de le modifier. |
| BO-13 | Étant donné une publication, un changement de rôle et une anonymisation, quand on lit le journal d'audit, alors 3 lignes existent avec l'acteur, la cible et l'état avant/après. |
| BO-15 | Étant donné un gestionnaire dont l'agence n'a ni logo ni bien, quand il se connecte pour la première fois, alors B-05 liste 5 étapes avec leur état (fait / à faire). |
| BO-19 | Étant donné la liste de départ des quartiers de Lomé, quand le gestionnaire ajoute « Avépozo », alors il apparaît dans les filtres et dans B-12. Un quartier utilisé ne peut que se désactiver. |
| BO-20 | Étant donné un contact avec 2 demandes et 1 visite, quand le gestionnaire l'anonymise, alors le nom, le numéro, l'e-mail et les messages sont effacés, la visite reste et une ligne est écrite au journal d'audit. Un Secrétariat ne voit pas le bouton. |
| BO-23 | Étant donné un membre de 2 agences, quand il se connecte, alors B-68 lui demande l'agence. Il ne voit ensuite que les données de cette agence, et peut en changer par le menu utilisateur. |

### Plateforme, comptes, notifications et transverse

| ID | Critère |
| --- | --- |
| PLAT-04 | Étant donné `create-agency.ts --name "Immo Test" --prefix IMM --subdomain immo-test --manager x@y.tg`, quand il s'exécute, alors l'agence, son domaine principal, ses réglages, son catalogue et ses quartiers existent, et l'e-mail d'invitation part. Relancé avec le même sous-domaine, il échoue sans rien créer. |
| ACC-01 | Étant donné un membre actif, quand il saisit un e-mail et un mot de passe corrects sur B-01, alors il arrive sur B-06 (ou B-68). Avec un mot de passe faux, le message est identique, que l'e-mail existe ou non. |
| ACC-02 | Étant donné une adresse quelconque, quand on demande la réinitialisation, alors le même message s'affiche. Le lien expire après 1 h et mène alors à E-05. |
| ACC-03 | Étant donné une invitation de rôle Secrétariat, quand l'invité ouvre le lien dans les 7 jours et définit son mot de passe, alors il arrive sur B-06 avec les droits du Secrétariat. Un lien utilisé ou expiré mène à E-05. L'invitation peut être renvoyée depuis B-43. |
| ACC-04 | Étant donné un membre désactivé avec une session ouverte, quand il fait une requête, alors elle est refusée, sans attendre l'expiration de sa session. |
| ACC-05 | Étant donné un membre, quand il change son nom dans B-08, alors B-07 et la liste de l'équipe affichent le nouveau nom. Un changement de mot de passe exige l'ancien. |
| NOT-01 | Étant donné une nouvelle demande sur un bien sans agent, quand elle est créée, alors chaque membre avec `inquiry.process` = all reçoit un e-mail dans les 2 min. Un échec d'envoi est réessayé jusqu'à 5 fois sans bloquer la demande. |
| NOT-02 | Étant donné 2 notifications non lues, quand le membre ouvre B-09, alors elles sont en tête, la cloche affiche 2, et un clic sur l'une la marque lue et ouvre sa cible. |
| NOT-03 | Étant donné une visite programmée, quand le membre touche « Confirmer sur WhatsApp » dans B-25, alors `wa.me` s'ouvre vers le numéro du contact avec la date, l'heure, le bien et le repère. |
| TRA-01 | Étant donné un bien masqué, quand on ouvre son URL, alors E-01 s'affiche (HTTP 404) avec un lien vers la recherche. Une action sans droit renvoie E-02 (HTTP 403). Le mode maintenance affiche E-04 (HTTP 503). |
| TRA-02 | Étant donné un membre de l'agence A, quand il interroge une table de l'agence B, alors il obtient 0 ligne en lecture et une erreur en écriture. Le test automatique échoue si une table n'a pas de politique d'accès. |
| TRA-03 | Étant donné un visiteur anonyme, quand il interroge directement les biens ou leur localisation privée, alors l'accès est refusé ; seules les fonctions publiques répondent. Un test de bout en bout cherche l'adresse de démo dans le HTML de P-03 et ne la trouve pas. |
| TRA-04 | Étant donné une fiche de 10 photos, quand Lighthouse mobile (Slow 4G, CPU ×4) la mesure en intégration continue, alors LCP < 3 s, JS initial ≤ 200 Ko compressés et score ≥ 80. Sinon, le déploiement échoue. |
| TRA-05 | Étant donné une largeur de 360 px, quand on parcourt les écrans P- du MVP, alors il n'y a aucun défilement horizontal et toutes les cibles tactiles mesurent au moins 44 px. |
| TRA-06 | Étant donné un contact créé par B-32 avec « consentement oral » coché, quand on l'enregistre, alors `consent_source = oral` et `consent_at` = maintenant. Sans case cochée, l'enregistrement est bloqué. |
| TRA-07 | Étant donné 3 vues d'IP différentes et 2 vues de la même IP dans l'heure, quand on lit les statistiques du jour, alors le bien compte 4 vues. Aucun cookie n'est posé. B-11 affiche le cumul sur 30 jours. |
| TRA-08 | Étant donné un montant de 150000 et une date du 5 déc. 2026 à 14:30 UTC, quand ils s'affichent, alors on lit « 150 000 FCFA », « 05/12/2026 » et « 14 h 30 ». |
| TRA-09 | Étant donné la copie de la base et des médias de la semaine, quand on restaure dans un projet neuf en suivant la procédure de restauration, alors le site de démo fonctionne avec ses photos en moins de 4 h. |

## Entités métier

Le produit manipule les entités ci-dessous ; leurs colonnes, contraintes et règles d'accès sont dans Doc.

| Entité | Nom technique | En une ligne | Version |
| --- | --- | --- | --- |
| Agence | `agency` | Client de DIA : nom, marque, coordonnées, préfixe de référence, statut. | MVP |
| Domaine | `agency_domain` | Sous-domaine ou domaine propre d'une agence, dont un seul principal. | MVP |
| Réglages d'agence | `agency_settings` | Mode de visite, frais par défaut, photos minimum, mises en avant, délais. | MVP |
| Textes légaux | `agency_legal_text` | Mentions, confidentialité et conditions propres à l'agence. | MVP |
| Profil | `profile` | Nom, téléphone et e-mail d'un utilisateur. | MVP |
| Membre | `membership` | Lien entre un utilisateur, une agence et un rôle ; actif ou désactivé. | MVP |
| Rôle et permissions | `role`, `permission`, `role_permission` | Ensembles de droits fins avec leur portée. | MVP |
| Invitation | `invitation` | Lien d'entrée valable 7 jours, pour un membre (MVP) ou un propriétaire (v2). | MVP |
| Ville, quartier | `city`, `neighborhood` | Ville de la plateforme ; quartiers propres à chaque agence. | MVP |
| Type de bien, caractéristique | `property_type`, `feature` | Catalogue de l'agence, copié depuis la liste de départ. | MVP |
| Bien | `property` | Objet à louer ou à vendre, avec ses conditions et son statut. | MVP |
| Localisation privée | `property_private_location` | Adresse exacte et notes d'accès (GPS exact en v1), jamais publiques. | MVP |
| Photo | `property_media` | Photo d'un bien, avec son ordre et la couverture. | MVP |
| Statistiques | `property_daily_stats` | Compteurs journaliers de vues, demandes et clics WhatsApp. | MVP |
| Contact | `contact` | Fiche unique par agence et par numéro, avec son étape. | MVP |
| Historique du contact | `contact_event` | Notes, changements de nom et d'étape, anonymisation. | MVP |
| Demande | `inquiry` | Demande d'information ou de visite d'un contact sur un bien. | MVP |
| Visite | `visit` | Rendez-vous sur un bien à une date, avec un agent. | MVP |
| Notification | `notification` | Message à un destinataire sur un canal, lu ou non. | MVP |
| Journal d'audit | `audit_log` | Trace des actions sensibles, en ajout seul. | MVP |
| Règle de créneau, exception | `visit_slot_rule`, `slot_exception` | Heures d'ouverture aux visites et dates spéciales. | v1 |
| Historique de visite | `visit_history` | Changements d'état et reports d'une visite. | v1 |
| Absence | `member_absence` | Indisponibilité déclarée d'un membre. | v1 |
| Compte rendu | `visit_report` | Retour de l'agent après une visite effectuée. | v1 |
| Configuration de paiement | `agency_payment_config` | Compte FedaPay de l'agence (mode, clé publique). | v1 |
| Paiement | `payment` | Transaction FedaPay d'une visite et son remboursement. | v1 |
| Propriétaire | `property_owner` | Personne qui confie un bien à l'agence. | v2 |
| Préférences et modèles de notification | `notification_preference`, `message_template` | Canaux activés par événement et textes des messages. | v2 |
| Super-admin, réglage plateforme | `platform_admin`, `platform_setting` | Équipe DIA et réglages communs à toutes les agences. | v2 |
| Événement de suivi | `event` | Suivi par session, après consentement. | v3 |

## Glossaire

Un seul mot par notion, dans l'interface comme dans les documents ; la colonne de droite liste les mots à éviter.

| Terme (interface) | Nom technique | Définition | À ne pas employer |
| --- | --- | --- | --- |
| Agence | `agency` | Client de DIA. Ses données sont isolées de celles des autres agences. | cliente, tenant |
| Domaine | `agency_domain` | Sous-domaine ou domaine propre d'une agence. Un seul est principal. |  |
| Domaine applicatif | `app.<domaine-dia>` | Adresse du back-office, de l'espace agent, de la console et de l'espace propriétaire. | /admin |
| Réglages d'agence | `agency_settings` | Mode de visite, frais, photos, délais. |  |
| Membre | `membership` | Utilisateur rattaché à une agence avec un rôle. | employé, staff |
| Rôle | `role` | Ensemble de permissions. |  |
| Gestionnaire | rôle `manager` | Tous les droits de son agence. | admin, directeur |
| Secrétariat | rôle `secretary` | Traite les demandes, programme les visites. | secrétaire |
| Agent | rôle `agent` | Effectue les visites. | agent de terrain |
| Agent du bien | `property.agent_id` | Membre responsable d'un bien (facultatif ; l'auteur par défaut). | responsable |
| Agent assignable | permission `visit.be_assigned` | Membre qui peut recevoir des visites et compte dans la capacité. |  |
| Permission, portée | `permission.key`, `own` / `all` | Droit fin, avec sa portée « siennes » ou « toutes ». |  |
| Propriétaire | `property_owner` (v2) | Personne qui confie un bien à l'agence. Ce n'est pas un rôle. | bailleur, mandant |
| Super-admin | `platform_admin` (v2) | Équipe DIA. | admin |
| Visiteur | aucun compte au MVP ; compte sans rôle d'agence en v1 | Personne qui consulte le site public. | client, internaute |
| Contact | `contact` | Fiche unique par agence et par numéro. | client, prospect, lead |
| Historique du contact | `contact_event` + demandes + visites | Fil chronologique de la fiche. | journal |
| Demande | `inquiry` | Message d'un contact sur un bien. | requête, lead |
| Demande d'information | `inquiry.kind = information` | Question sur un bien. |  |
| Demande de visite | `inquiry.kind = visit_request` | Visite souhaitée, sans créneau. | réservation |
| Visite | `visit` | Rendez-vous sur un bien à une date et une heure. | rendez-vous |
| Réservation | `visit.booked_by = visitor` (v1) | Visite prise par le visiteur sur un créneau. |  |
| Créneau | calculé (v1) | Plage proposée à la réservation. | disponibilité |
| Mode de visite | `visit_booking_mode` | Contact seul (`contact_only`), visite gratuite sur demande (`on_request`), visite sur créneaux (`slots`, v1). |  |
| Frais de visite | `default_visit_fee`, `property.visit_fee` | Montant en FCFA (0 = gratuite). |  |
| Compte rendu | `visit_report` (v1) | Retour de l'agent après la visite. | rapport |
| Absence | `member_absence` (v1) | Indisponibilité déclarée d'un membre. |  |
| Paiement | `payment` (v1) | Transaction FedaPay d'une visite. |  |
| Bien | `property` | Objet à louer ou à vendre. | annonce, logement |
| Référence | `property.reference` (ex. `IMM-0042`) | Code court du bien, unique par agence. | numéro, id |
| Type de bien | `property_type` | Appartement, villa, terrain… | catégorie |
| Caractéristique | `feature` | Attribut typé d'un bien. | équipement, option |
| Ville | `city` | Ville de la plateforme. |  |
| Quartier | `neighborhood` | Quartier d'une ville, propre à l'agence. | zone, secteur |
| Point de repère | `property.landmark_text` | Indication publique (« près du marché d'Agoè »). |  |
| Localisation privée | `property_private_location` | Adresse et GPS exacts. |  |
| Mise en avant | `property.featured_until` | Bien placé en tête jusqu'à une date. | sponsorisé, boost |
| Confirmation de disponibilité | `property.availability_confirmed_at` | Dernière date de confirmation. |  |
| Masqué | calculé (non stocké) | Publié, mais non confirmé depuis plus de 45 jours. | statut masqué |
| Journal d'audit | `audit_log` | Trace des actions sensibles. | historique |
| Notification | `notification` | Message à un destinataire sur un canal. |  |
| Statistiques | `property_daily_stats` | Compteurs journaliers sans cookie. | suivi |
| Événement de suivi | `event` (v3) | Suivi par session, après consentement. |  |
| Textes légaux | `agency_legal_text` | Mentions, confidentialité, conditions. |  |
| Plateforme centrale | — (v3) | Marketplace multi-agences. | phase 2 |
| PWA | — | Application web installable sur téléphone ; forme de l'espace agent (v1). | application native |
| FedaPay | — | Service de paiement par mobile money et carte ; chaque agence a son propre compte (v1). |  |

## Risques produit

Le plus gros risque n'est pas technique : c'est que les agences pilotes n'utilisent pas DIA au quotidien, puis n'acceptent pas de payer.

| Risque | Effet | Parade | Version concernée |
| --- | --- | --- | --- |
| Les pilotes n'adoptent pas l'outil | On code pour des clients qui n'achètent pas | Entretien avec chaque agence avant la fin du MVP ; suivi des métriques dès la mise en production ; prix fixé avant la fin du pilote | MVP |
| Annonces périmées | Les visiteurs perdent confiance | Confirmation tous les 30 jours, masquage à J+45 (H.3) | MVP |
| Demandes traitées trop tard | Le contact part chez un concurrent | Alerte e-mail + in-app à chaque demande (I-3) ; carte « nouvelles demandes » à l'accueil ; métrique « traitées en moins de 24 h » | MVP |
| Nom de contact écrasé par un tiers | Fiche contact faussée, numéro non vérifié au MVP | Le nom ne change pas au fil des demandes (H.5) | MVP |
| Fuite de données entre agences | Perte de confiance, risque juridique | Isolation testée automatiquement (TRA-02) | MVP |
| Contournement de l'agence par le client | L'agence perd sa commission | Adresse exacte réservée à l'agence et à l'agent de la visite (TRA-03, G.3) ; le propriétaire ne voit pas les visiteurs | MVP / v2 |
| Textes légaux ou consentement non conformes | Risque juridique au pilote | Validation par un juriste local avant la mise en production (L-4) | MVP |
| Site lent sur les téléphones d'entrée de gamme | Les visiteurs abandonnent | Budget de performance mesuré à chaque déploiement (TRA-04) | MVP |
| Les agents ne remplissent pas les comptes rendus | Pas de suivi ni de relance | Compte rendu en 4 touches ; carte « comptes rendus manquants » ; rappel J+1 (I-22) | v1 |
| Litiges sur les frais de visite | Mauvaise réputation de l'agence | Politique affichée avant paiement ; remboursement intégral si l'agence annule (H.2) | v1 |
| Coût ou livraison des SMS | Codes non reçus, facture imprévue | Agrégateur mesuré sur Togocom et Moov avant la v1 ; plafond mensuel avec alerte à 80 % (I-23) | v1 |

## Questions ouvertes

Quatre points produit du référentiel restent à trancher avant ou pendant le MVP ; les points techniques (L-1, L-5, L-7, L-8) sont suivis dans le plan d'implémentation (tableau des points L).

| # | Point | Qui tranche | Avant |
| --- | --- | --- | --- |
| L-2 | Nom du domaine DIA (`<domaine-dia>`), dont dépendent l'adresse du back-office, les sous-domaines d'agence et l'expéditeur des e-mails. | Thibaut + associé | Fondation (MVP) |
| L-3 | Listes de départ (H.11) : quartiers de Lomé, types, caractéristiques et unités. | Associé avec les 2 agences pilotes | Fondation (MVP) |
| L-4 | Validation juridique : compteurs sans cookie, textes légaux par défaut, consentement oral, anonymisation plutôt qu'effacement. | Juriste local | Mise en production du pilote |
| L-6 | Le Gestionnaire doit-il pouvoir recevoir des visites par défaut (`visit.be_assigned`) ? Dans les petites agences, il visite aussi ; cela gonfle la capacité en v1. | Thibaut avec les pilotes | Écrans de visites du MVP |

Questions sans numéro, pour l'associé et les agences pilotes :

- [ ] Prix de DIA (installation, abonnement) et moment où les pilotes commencent à payer.
- [ ] Cible de la métrique « demandes de visite converties en visite ».
- [ ] Comment arrivent les demandes aujourd'hui, et combien par semaine ?
- [ ] Les agences font-elles payer les visites, combien, et rembourseraient-elles ?
- [ ] Les frais de visite sont-ils déduits de la commission quand le client conclut ?
- [ ] Combien d'agents, et qui répartit les visites ?
- [ ] Faut-il un type de bail (commercial, longue durée sur terrain) ?
- [ ] Les agences utilisent-elles Togohome ou un autre portail ?
