# Inventaire des interfaces — DIA (v0.3)

2026-12-05 · LEGUEDE Komlagan Thibaut Legrand

DIA compte 120 écrans : 59 au MVP, 31 en v1, 23 en v2 et 7 en v3. Chaque ID, nom, exigence et version suit la section C du référentiel DIA (rév. 2). Les exigences et la définition des versions sont décrites dans le doc ; l'ordre de réalisation est dans le doc.

## Méthode

Un écran = une tâche : une liste, un formulaire et une page de lecture sont trois écrans distincts. Chaque écran porte les exigences qui le justifient, son point d'entrée et la version qui le livre.

Types d'écran : Liste, Lecture, Formulaire, Assistant (formulaire en plusieurs étapes), Vue (tableau de bord, calendrier), Système (messages, erreurs, bandeaux).

Six passes vérifient la liste :

1. Par exigence : chaque exigence fonctionnelle a au moins un écran.
2. Par parcours : chaque étape, confirmation ou erreur d'un parcours est un écran.
3. Par état : chargement, vide, erreur, droit insuffisant, lien expiré.
4. Par rôle : visiteur, propriétaire, secrétariat, gestionnaire, agent, super-admin.
5. Par déduction : tout ce qui se règle ou se saisit a un écran pour le faire.
6. Par point d'entrée : chaque écran est atteignable depuis un menu, un lien, un message ou un autre écran de sa version ou d'une version antérieure.

## Résultat des contrôles

120 écrans actifs, 0 écran orphelin et 0 exigence fonctionnelle sans écran.

| Espace | MVP | v1 | v2 | v3 | Total |
| --- | --- | --- | --- | --- | --- |
| Site public (P) | 10 | 5 | 0 | 1 | 16 |
| Compte visiteur (C) | 1 | 7 | 0 | 0 | 8 |
| Espace propriétaire (O) | 0 | 0 | 4 | 2 | 6 |
| Back-office (B) | 43 | 12 | 9 | 3 | 67 |
| Espace agent (A) | 0 | 6 | 3 | 0 | 9 |
| Console (S) | 0 | 0 | 6 | 1 | 7 |
| Pages système (E) | 5 | 1 | 1 | 0 | 7 |
| **Total** | **59** | **31** | **23** | **7** | **120** |

- **Orphelins : 0.** Chaque point d'entrée existe dans la version de l'écran ou avant. Les écrans MVP n'ont que des entrées MVP.
- **Exigences sans écran : 0 parmi les exigences fonctionnelles.** Les exigences techniques TRA-02 à TRA-05, TRA-08 et TRA-09 n'ont pas d'écran propre. BO-13 non plus : le serveur écrit le journal, B-63 le consulte en v1.
- **Exigences ultérieures citées par un écran MVP.** PUB-12, REC-01, REC-02, BO-17 et BO-22 décrivent l'évolution de P-02, P-03, B-06 et B-54. Ce ne sont pas des prérequis du MVP.
- **Numérotation.** Les ID sont stables. Les écrans B-66, B-67, B-68 et S-07 prennent les numéros suivants de leur famille. B-58 est fusionné dans B-55 et son numéro n'est pas réutilisé.

## Site public

Visiteur, sur le sous-domaine ou le domaine de l'agence. 16 écrans. Appareil cible : téléphone d'abord, conçu pour 360 px sans défilement horizontal, cibles tactiles d'au moins 44 px (TRA-05), utilisable aussi sur ordinateur.

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| P-01 | Accueil | Vue | PUB-01, PUB-11 | URL du site ; logo de toute page P-* | MVP |
| P-02 | Résultats de recherche | Liste | PUB-02, PUB-03, REC-01, REC-02 | P-01 (recherche, rubriques) ; C-08 (Louer, Acheter) | MVP |
| P-03 | Fiche d'un bien | Lecture | PUB-04, PUB-05, PUB-08, PUB-09, PUB-10, PUB-12, PUB-13, VIS-02, REC-02 | P-01, P-02, P-03 (similaires) ; lien partagé | MVP |
| P-04 | Galerie photos plein écran | Lecture | PUB-04 | P-03 | MVP |
| P-05 | Demande d'information | Formulaire | PUB-06, PUB-14, TRA-06 | P-03 (« Une question ») | MVP |
| P-06 | Demande envoyée | Lecture | PUB-06 | P-05 | MVP |
| P-07 | Contact de l'agence | Lecture | PUB-11 | C-08 ; pied de page | MVP |
| P-08 | Pages légales | Lecture | PUB-15 | Pied de page ; P-05 ; P-10 | MVP |
| P-10 | Demander une visite (sans compte) | Formulaire | PUB-07, PUB-14, VIS-10, TRA-06 | P-03 (« Demander une visite », mode `on_request`) | MVP |
| P-11 | Visite demandée | Lecture | PUB-07 | P-10 | MVP |
| P-12 | Choix du créneau | Assistant | PUB-17, VIS-01, VIS-09 | P-03 (« Programmer une visite », mode `slots`) | v1 |
| P-13 | Frais et paiement | Assistant | VIS-02, VIS-03, VIS-04, VIS-12 | P-12 (après C-01) | v1 |
| P-14 | Paiement en attente | Système | VIS-04, VIS-05 | P-13 | v1 |
| P-15 | Paiement échoué ou abandonné | Système | VIS-04, VIS-05 | Retour FedaPay ; P-14 | v1 |
| P-16 | Visite confirmée | Lecture | PUB-17, VIS-08, NOT-04 | P-14 ; P-12 (visite gratuite) | v1 |
| P-09 | Bandeau de consentement au suivi | Système | PUB-16 | Première visite du site | v3 |

L'action principale de P-03 dépend du mode de visite de l'agence (PUB-13) : « Une question » en `contact_only`, « Demander une visite » en `on_request`, « Programmer une visite » en `slots` (v1). Un bien `reserved` n'a pas d'action de visite.

## Compte visiteur

Visiteur, sur le site public de l'agence. 8 écrans, dont le menu C-08 dès le MVP. Appareil cible : téléphone d'abord, avec les gabarits du site public, conçu d'abord pour 360 px (H.10).

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| C-08 | Menu de navigation | Système | PUB-01, PUB-11 | Bouton menu de chaque page P-* | MVP |
| C-01 | Connexion par numéro et code | Formulaire | VIS-11 | P-12 ; C-08 | v1 |
| C-02 | Mes visites | Liste | VIS-08 | C-08 ; P-16 | v1 |
| C-03 | Détail d'une visite | Lecture | VIS-08, VIS-12, NOT-04 | C-02 ; lien à jeton du SMS | v1 |
| C-04 | Reporter une visite | Formulaire | VIS-08, VIS-09, VIS-12 | C-03 | v1 |
| C-05 | Annuler une visite | Formulaire | VIS-08, VIS-12 | C-03 | v1 |
| C-06 | Mon profil | Lecture | ACC-06 | C-08 | v1 |
| C-07 | Modifier mon profil | Formulaire | ACC-06 | C-06 | v1 |

Contenu de C-08 : au MVP, Accueil, Louer, Acheter, Terrains, Contact, Pages légales ; en v1, s'y ajoutent Se connecter, Mes visites et Mon profil.

## Espace propriétaire

Propriétaire invité par l'agence, sur `app.<domaine-dia>/proprietaire`. 6 écrans, aucun au MVP. Appareil cible : ordinateur à partir de 1280 px, utilisable jusqu'à 360 px avec une navigation basse sur mobile (H.10).

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| O-01 | Inscription sur invitation | Formulaire | PRO-01, ACC-07 | Lien SMS ou WhatsApp envoyé depuis B-51 | v2 |
| O-02 | Mes biens | Liste | PRO-04 | O-01 ; accueil de l'espace propriétaire | v2 |
| O-03 | Détail d'un de mes biens | Lecture | PRO-05 | O-02 | v2 |
| O-06 | Confirmer la disponibilité | Formulaire | PRO-06, BO-05 | O-03 ; SMS de rappel | v2 |
| O-04 | Déposer un bien | Assistant | PRO-02 | O-02 | v3 |
| O-05 | Corriger un bien | Assistant | PRO-03 | O-03 ; SMS « correction demandée » | v3 |

## Back-office

Gestionnaire, secrétariat et agent selon leurs permissions, sur `app.<domaine-dia>/[agence]`. 67 écrans, dont 43 au MVP. Appareil cible : ordinateur à partir de 1280 px, utilisable jusqu'à 360 px avec une navigation basse sur mobile (H.10).

### Accès, profil et accueil

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-01 | Connexion membre | Formulaire | ACC-01 | URL `app.<domaine-dia>/connexion` | MVP |
| B-02 | Mot de passe oublié | Formulaire | ACC-02 | B-01 | MVP |
| B-03 | Nouveau mot de passe | Formulaire | ACC-02 | E-mail envoyé par B-02 | MVP |
| B-04 | Accepter une invitation | Formulaire | ACC-03, PLAT-04 | E-mail d'invitation (B-44 ou script) | MVP |
| B-68 | Choisir une agence | Liste | BO-23 | B-01 (membre de 2 agences ou plus) ; menu utilisateur | MVP |
| B-05 | Premiers pas de l'agence | Vue | BO-15 | B-01 (première connexion du gestionnaire) ; B-06 | MVP |
| B-06 | Tableau de bord | Vue | BO-01, BO-17 | B-01 ; B-68 ; logo | MVP |
| B-07 | Mon profil | Lecture | ACC-05 | Menu utilisateur | MVP |
| B-08 | Modifier mon profil et mon mot de passe | Formulaire | ACC-05 | B-07 | MVP |
| B-09 | Centre de notifications | Liste | NOT-01, NOT-02 | Cloche de l'en-tête | MVP |

### Biens

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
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

### Demandes

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-20 | Liste des demandes | Liste | BO-07, PUB-07 | Menu Demandes ; B-06 | MVP |
| B-21 | Détail d'une demande | Lecture | BO-07, NOT-03 | B-20 ; B-09 ; e-mail | MVP |
| B-22 | Qualifier, refuser ou clore une demande | Formulaire | BO-07 | B-21 | MVP |

### Visites

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-23 | Liste des visites | Liste | BO-08 | Menu Visites ; B-06 | MVP |
| B-25 | Détail d'une visite | Lecture | BO-08, NOT-03 | B-23 ; B-06 ; B-31 ; B-09 | MVP |
| B-26 | Programmer une visite (créer, convertir, modifier date et agent) | Formulaire | BO-07, BO-08 | B-21 (« Convertir en visite ») ; B-31 ; B-25 | MVP |
| B-29 | Annuler une visite | Formulaire | BO-08 | B-25 | MVP |
| B-67 | Statut d'une visite (effectuée, client absent) | Formulaire | BO-08 | B-25 | MVP |
| B-24 | Calendrier des visites | Vue | BO-24 | B-23 (bascule) | v1 |
| B-27 | Affecter un agent | Formulaire | BO-24 | B-25 | v1 |
| B-28 | Reporter une visite | Formulaire | BO-24, VIS-12 | B-25 | v1 |

Au MVP, une visite est simple : date, heure et agent, sans créneau ni paiement. B-26 la crée directement à l'état `assigned` et sait modifier sa date et son agent.

### Contacts

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-30 | Liste des contacts | Liste | BO-09 | Menu Contacts | MVP |
| B-31 | Fiche contact | Lecture | BO-09, VIS-06 | B-30 ; B-21 ; B-25 | MVP |
| B-32 | Ajouter ou modifier un contact | Formulaire | BO-09, TRA-06 | B-30 ; B-31 | MVP |
| B-33 | Changer l'étape ou ajouter une note | Formulaire | BO-09 | B-31 | MVP |
| B-66 | Anonymiser un contact | Formulaire | BO-20 | B-31 | MVP |

### Paiements

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-34 | Liste des paiements | Liste | BO-10 | Menu Paiements ; B-06 | v1 |
| B-35 | Détail d'un paiement | Lecture | BO-10, VIS-05, VIS-13 | B-34 ; B-25 | v1 |
| B-36 | Marquer un remboursement | Formulaire | BO-10, VIS-12 | B-35 | v1 |

### Catalogue et quartiers

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-37 | Types de biens | Liste | BO-06 | Menu Catalogue | MVP |
| B-38 | Créer ou modifier un type | Formulaire | BO-06 | B-37 | MVP |
| B-39 | Caractéristiques | Liste | BO-06 | Menu Catalogue | MVP |
| B-40 | Créer ou modifier une caractéristique | Formulaire | BO-06 | B-39 | MVP |
| B-41 | Quartiers | Liste | BO-19, PUB-02, PUB-05 | Menu Catalogue ; B-05 | MVP |
| B-42 | Créer ou modifier un quartier | Formulaire | BO-19 | B-41 | MVP |

### Équipe

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-43 | Membres de l'équipe | Liste | BO-11 | Menu Équipe ; B-05 | MVP |
| B-44 | Inviter un membre | Formulaire | BO-11, ACC-03 | B-43 | MVP |
| B-45 | Modifier un membre (rôle, désactivation) | Formulaire | BO-11, ACC-04 | B-43 | MVP |
| B-48 | Disponibilité des agents | Vue | VIS-14, VIS-09 | Menu Équipe | v1 |
| B-49 | Déclarer une absence | Formulaire | VIS-14 | B-48 | v1 |
| B-46 | Rôles | Liste | BO-14 | B-43 (onglet) | v2 |
| B-47 | Créer ou modifier un rôle | Formulaire | BO-14 | B-46 | v2 |

### Propriétaires

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-50 | Propriétaires | Liste | PRO-01, PRO-04 | Menu Propriétaires | v2 |
| B-51 | Inviter un propriétaire | Formulaire | PRO-01 | B-50 ; B-11 | v2 |
| B-52 | Fiche propriétaire | Lecture | PRO-01, PRO-04 | B-50 | v2 |

### Paramètres

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-53 | Identité et marque | Formulaire | BO-12, PUB-11 | Menu Paramètres ; B-05 | MVP |
| B-54 | Domaine du site (lecture seule au MVP) | Formulaire | BO-12, BO-22 | Menu Paramètres | MVP |
| B-55 | Mode de visite et frais par défaut | Formulaire | BO-12, VIS-10, VIS-02 | Menu Paramètres ; B-05 | MVP |
| B-56 | Textes légaux de l'agence | Formulaire | BO-12, PUB-15 | Menu Paramètres | MVP |
| B-57 | Créneaux et politique d'annulation | Formulaire | VIS-01, VIS-12 | Menu Paramètres | v1 |
| B-59 | Paiement FedaPay | Formulaire | VIS-03, VIS-07 | Menu Paramètres | v1 |
| B-60 | Préférences de notification | Formulaire | BO-16 | Menu Paramètres | v2 |
| B-61 | Modèles de messages | Liste | BO-16 | B-60 | v2 |
| B-62 | Modifier un modèle de message | Formulaire | BO-16 | B-61 | v2 |

B-55 règle le mode de visite (`contact_only` ou `on_request` au MVP, `slots` en v1) et les frais par défaut (`default_visit_fee`).

### Journal et import

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| B-63 | Journal d'audit | Liste | BO-18 | Menu Journal | v1 |
| B-64 | Détail d'une entrée du journal | Lecture | BO-18 | B-63 | v1 |
| B-65 | Importer des biens | Formulaire | BO-21 | B-10 | v2 |

## Espace agent

Agent, sur `app.<domaine-dia>/[agence]/agent`, en application installable (PWA). 9 écrans, aucun au MVP : au MVP, le secrétariat ou le gestionnaire marque la visite dans B-67. Appareil cible : téléphone, conçu pour 360 px sans défilement horizontal, cibles tactiles d'au moins 44 px (TRA-05).

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| A-01 | Mes visites | Liste | AG-01 | Accueil de la PWA ; notification d'affectation | v1 |
| A-02 | Détail d'une visite | Lecture | AG-02 | A-01 | v1 |
| A-03 | Statut de la visite | Formulaire | AG-03 | A-02 | v1 |
| A-04 | Compte rendu de visite | Formulaire | AG-04, AG-05 | A-02 ; A-03 | v1 |
| A-05 | Notifications de l'agent | Liste | AG-06, NOT-02, NOT-05 | Cloche de A-01 | v1 |
| A-06 | Installer l'application | Lecture | AG-09 | A-01 | v1 |
| A-07 | Mes biens à confirmer | Liste | AG-08 | Menu agent | v2 |
| A-08 | Confirmer un bien | Formulaire | AG-08, BO-05 | A-07 | v2 |
| A-09 | Mes contacts à relancer | Liste | AG-07 | Menu agent | v2 |

## Console

Super-admin de l'équipe DIA, sur `app.<domaine-dia>/console`. 7 écrans, aucun au MVP : avant la v2, une agence s'ouvre par le script `scripts/create-agency.ts` (PLAT-04). Appareil cible : ordinateur à partir de 1280 px, utilisable jusqu'à 360 px avec une navigation basse sur mobile (H.10).

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| S-01 | Liste des agences | Liste | PLAT-02, PLAT-03 | URL `app.<domaine-dia>/console` | v2 |
| S-02 | État d'une agence | Lecture | PLAT-03 | S-01 | v2 |
| S-03 | Créer une agence | Formulaire | PLAT-01 | S-01 | v2 |
| S-04 | Modifier une agence | Formulaire | PLAT-01, BO-22 | S-02 | v2 |
| S-05 | Suspendre ou réactiver une agence | Formulaire | PLAT-02 | S-02 | v2 |
| S-06 | Réglages de la plateforme | Formulaire | PLAT-05 | S-01 | v2 |
| S-07 | Poids du classement | Formulaire | REC-01 | S-06 | v3 |

## Pages système

Tous les rôles. 7 écrans, dont 5 au MVP. Appareil cible : celui de l'espace qui affiche la page ; sur le site public et dans la PWA, les mêmes contraintes de 360 px s'appliquent.

| ID | Écran | Type | Exigences | Point d'entrée | Version |
| --- | --- | --- | --- | --- | --- |
| E-01 | Page introuvable (404) | Système | TRA-01 | Adresse invalide ; bien masqué, archivé, loué ou vendu ; domaine inconnu | MVP |
| E-02 | Accès refusé (403) | Système | TRA-01 | Action sans droit | MVP |
| E-03 | Erreur serveur (500) | Système | TRA-01 | Panne | MVP |
| E-04 | Maintenance | Système | TRA-01 | `MAINTENANCE_MODE=1` | MVP |
| E-05 | Lien expiré ou invalide | Système | TRA-01, ACC-02, ACC-03, VIS-08 | Lien d'invitation ou de réinitialisation (MVP) ; lien de visite (v1) | MVP |
| E-07 | Hors-ligne | Système | AG-09 | Perte de réseau dans la PWA | v1 |
| E-06 | Site suspendu | Système | PLAT-02 | Site d'une agence `suspended` | v2 |

## Parcours

Onze parcours couvrent le MVP ; sept autres arrivent avec les versions suivantes.

| Parcours | Rôle | Écrans, dans l'ordre | Version |
| --- | --- | --- | --- |
| Contacter l'agence | Visiteur | P-01 ou P-02 → P-03 → P-05 → P-06 ; ou bouton WhatsApp de P-03 | MVP |
| Demander une visite sans compte | Visiteur | P-03 (mode `on_request`) → P-10 → P-11 ; la demande arrive dans B-20 | MVP |
| Ouvrir une agence | Équipe DIA (script), gestionnaire | Script `scripts/create-agency.ts` → e-mail d'invitation → B-04 → B-05 → B-53, B-55, B-41, B-12, B-44 | MVP |
| Se connecter | Membre | B-01 → B-68 (2 agences ou plus) → B-06 | MVP |
| Récupérer son mot de passe | Membre | B-01 → B-02 → e-mail → B-03 ; lien périmé → E-05 | MVP |
| Intégrer un collaborateur | Gestionnaire, invité | B-43 → B-44 → e-mail d'invitation → B-04 → B-06 | MVP |
| Publier un bien | Gestionnaire, secrétariat | B-10 → B-12 → B-11 (publier, gestionnaire) → B-14 (facultatif) | MVP |
| Traiter une demande | Secrétariat, gestionnaire | B-09 ou e-mail → B-21 → B-22 (qualifier, refuser, clore) ou B-26 (convertir en visite) | MVP |
| Mener une visite simple | Secrétariat, gestionnaire | B-26 → B-25 (lien WhatsApp de confirmation) → B-67 (effectuée ou client absent) ou B-29 (annuler) | MVP |
| Confirmer la disponibilité | Gestionnaire, secrétariat, agent du bien | E-mail ou B-09 → B-15 → B-16 ; ou B-11 → B-16 | MVP |
| Suivre un contact | Secrétariat, gestionnaire | B-30 → B-31 → B-32, B-33 ou B-66 (anonymiser, gestionnaire) | MVP |
| Réserver et payer une visite | Visiteur | P-03 (mode `slots`) → P-12 → C-01 → P-13 → P-14 → P-16 ; échec → P-15 ; visite gratuite : P-12 → P-16 | v1 |
| Gérer sa visite | Visiteur | C-08 → C-02 → C-03 → C-04 ou C-05 ; ou lien à jeton du SMS → C-03 | v1 |
| Traiter une visite complète | Secrétariat, agent | B-23 ou B-24 → B-25 → B-27 → A-01 → A-02 → A-03 → A-04 | v1 |
| Rembourser un paiement | Gestionnaire | Carte de B-06 → B-34 → B-35 → B-36 | v1 |
| Suivre ses biens | Propriétaire | B-50 → B-51 → lien SMS ou WhatsApp → O-01 → O-02 → O-03 ; O-06 sur rappel | v2 |
| Ouvrir une agence depuis la console | Super-admin | S-01 → S-03 → e-mail d'invitation → B-04 → B-05 | v2 |
| Déposer un bien | Propriétaire, gestionnaire | O-02 → O-04 → B-17 → B-18 → B-19 ; correction demandée → O-05 | v3 |

## États par écran MVP

Les 59 écrans MVP suivent quatre règles communes ; le tableau ne note que ce qui les précise.

- **Chargement.** Listes, lectures et vues : squelette de la mise en page. Formulaires et assistants : bouton d'envoi désactivé pendant l'envoi.
- **Vide.** Liste vide : une phrase et l'action qui la remplit, si le membre en a le droit. Filtres sans résultat : bouton « Effacer les filtres ».
- **Erreur.** Champ invalide : message sous le champ, saisie gardée. Panne : E-03. Adresse inconnue : E-01.
- **Droit insuffisant.** L'interface masque ce qui est interdit ; un appel direct renvoie E-02. Le serveur revérifie les actions sensibles. Les pages publiques n'ont pas de droit à vérifier.

| ID | Vide | Erreur | Droit insuffisant |
| --- | --- | --- | --- |
| P-01 | Rubrique vide masquée (PUB-01) | — | — |
| P-02 | « Aucun bien ne correspond » + effacer les filtres | — | — |
| P-03 | Moins de 4 similaires : élargissement H.8 ; aucun : bloc masqué | Bien masqué, archivé, loué ou vendu : E-01 ; bien `reserved` : pas d'action de visite | — |
| P-04 | — | Photo non chargée : image de remplacement | — |
| P-05 | — | Turnstile échoué ; limite d'envois atteinte (PUB-14) : message, lien WhatsApp de l'agence | — |
| P-06 | — | — | — |
| P-07 | Coordonnée non saisie : ligne masquée | — | — |
| P-08 | Texte d'agence absent : texte par défaut de la plateforme (PUB-15) | — | — |
| P-10 | — | Comme P-05 ; jour hors de la plage aujourd'hui à J+30 refusé | — |
| P-11 | — | — | — |
| C-08 | — | — | — |
| B-01 | — | Échec : message unique, qui ne dit pas si l'e-mail existe (ACC-01) | Membre désactivé : accès refusé |
| B-02 | — | Même confirmation que l'adresse existe ou non (ACC-02) | — |
| B-03 | — | Lien de plus d'1 h ou déjà utilisé : E-05 | — |
| B-04 | — | Invitation de plus de 7 jours : E-05 | — |
| B-68 | Affiché seulement à partir de 2 agences | — | Agence où le membre est désactivé : absente |
| B-05 | Étapes faites marquées comme telles (BO-15) | — | Étape hors des droits : masquée |
| B-06 | Carte à zéro : « Rien à traiter » | Carte en erreur isolée, les autres restent | Carte sans la permission : non affichée (BO-01) |
| B-07 | — | — | — |
| B-08 | — | Mot de passe refusé : message sous le champ | Son propre profil seulement |
| B-09 | « Aucune notification » | — | Ses notifications seulement |
| B-10 | « Aucun bien » + « Nouveau bien » | — | Agent : lecture seule, sans création |
| B-11 | Statistiques sur 30 jours affichées à zéro | Publication refusée : conditions manquantes listées (F.1) | Publier, archiver, mettre en avant : gestionnaire ; adresse exacte masquée sans `property.exact_address` |
| B-12 | — | Photo refusée : message par fichier, formulaire gardé (H.4) ; brouillon gardé à chaque étape | Sans `property.create` : E-02 |
| B-13 | — | Suppression sous le minimum de photos refusée sur un bien publié ou réservé (H.4) | Sans `property.update` : E-02 |
| B-14 | — | Plafond `max_featured` atteint : refus avec message (H.6) | Sans `property.feature` : E-02 |
| B-15 | « Aucun bien à confirmer » | — | Agent : ses biens (`own`) |
| B-16 | — | Bien ni publié ni réservé : action absente | Sans `property.confirm` sur ce bien : E-02 |
| B-20 | « Aucune demande » | — | Agent : demandes de ses biens (`own`) |
| B-21 | — | — | Agent : sans « Convertir en visite » |
| B-22 | — | Refus sans motif bloqué ; demande déjà terminée : action absente | Sans `inquiry.process` : E-02 |
| B-23 | « Aucune visite » | — | Agent : ses visites (`own`) |
| B-25 | — | Visite annulée par le système (H.9) : motif + lien WhatsApp d'excuse | Boutons masqués sans `visit.cancel`, `visit.assign` ou `visit.update_status` |
| B-26 | Aucun membre assignable : message + lien vers B-43 | Date, heure ou agent manquant bloque l'envoi (F.3) | Sans `visit.create` : E-02 |
| B-29 | — | Motif d'annulation obligatoire | Sans `visit.cancel` : E-02 |
| B-67 | — | Avant l'heure de la visite : action absente (F.3) | Sans `visit.update_status` sur cette visite : E-02 |
| B-30 | « Aucun contact » + « Ajouter un contact » | — | Agent : ses contacts (`own`), sans création |
| B-31 | Historique vide ; contact anonymisé : « Contact supprimé » | — | Boutons masqués sans `contact.update` ou `contact.delete` |
| B-32 | — | Numéro déjà connu dans l'agence : lien vers la fiche existante (H.5) | Sans `contact.create` ou `contact.update` : E-02 |
| B-33 | — | — | Sans `contact.update` : E-02 |
| B-66 | — | Confirmation exigée : opération irréversible (H.5) | Sans `contact.delete` : E-02 |
| B-37, B-39 | Liste vide : bouton de création | — | Sans `catalog.manage` : E-02 |
| B-38, B-40 | — | — | Sans `catalog.manage` : E-02 |
| B-41 | « Aucun quartier » + « Nouveau quartier » | — | Sans `catalog.manage` : E-02 |
| B-42 | — | Quartier utilisé par un bien : suppression refusée, désactivation proposée (BO-19) | Sans `catalog.manage` : E-02 |
| B-43 | Seul membre : invitation proposée | — | Sans `team.manage` : E-02 |
| B-44 | — | — | Sans `team.manage` : E-02 |
| B-45 | — | Désactivation : confirmation, visites à venir passées `to_reassign` (ACC-04) | Sans `team.manage` : E-02 |
| B-53 | — | Couleurs sous le contraste 4,5:1 refusées (ADR-06) | Sans `settings.manage` : E-02 |
| B-54 | — | — | Sans `settings.manage` : E-02 |
| B-55 | — | Changement de mode : confirmation avant enregistrement | Sans `settings.manage` : E-02 |
| B-56 | Champ vide : texte par défaut de la plateforme (PUB-15) | — | Sans `settings.manage` : E-02 |
| E-01 à E-05 | Pages fixes, sans état propre | — | — |

## Maquettes

Les maquettes de l'artefact de design utilisent encore d'anciens numéros pour le back-office. Elles seront réalignées sur cet inventaire. En cas d'écart, l'ID et le nom donnés ici font foi.
