# Audit de conversion et de psychologie utilisateur — DIA

Date : 2026-12-15. Périmètre : parcours MVP sur données fictives (`DIA_DATA_SOURCE=mock`) : site public
d'un visiteur et back-office d'une agence. Branche : `conversion/optimisation-parcours`, indépendante
des améliorations de design de `design/refonte-ui-ux`.

## Méthode

- Relecture des 59 écrans et des parcours de la section C (recherche → fiche → question ou visite ;
  connexion → tableau de bord → biens, demandes, visites, contacts, catalogue, équipe, réglages).
- Lecture des règles du référentiel (PUB, VIS, BO, TRA), des tests Playwright et des composants DIA.
- Grille : charge cognitive, visibilité de l'état, contrôle et liberté, prévention et récupération des
  erreurs, confiance, effort perçu, clarté de l'étape suivante.
- Contraintes conservées : pas d'avis, note ou statistique inventés ; pas de fausse urgence ; consentement
  explicite ; vouvoiement ; accessibilité (44 px, contraste, clavier) ; aucun changement de couleur,
  police ou token du design system.

## Parcours et points de friction

### Visiteur (site public)

| # | Écran / étape | Friction observée | Effet probable | Priorité | Traitement |
|---|---|---|---|---|---|
| V1 | P-01 Accueil | Un seul bouton « Rechercher » mène à la liste complète : le visiteur doit encore choisir son intention. | Abandon ou étape inutile avant de voir des biens pertinents. | P1 | **Fait** : raccourcis « Location », « Vente », « Terrains » dans le hero, en un clic vers une recherche filtrée. |
| V2 | P-02 Recherche | Les filtres appliqués ne sont visibles que dans l'URL ; le visiteur ne sait pas pourquoi peu de biens sortent. | Perte de contrôle, retour en arrière, abandon. | P1 | **Fait** : puces « Filtres actifs » (transaction, type, ville, quartier, budget) avec retrait individuel et « Effacer les filtres ». |
| V3 | P-02 Recherche sans résultat | Message générique, aucune explication des filtres en cause. | Le visiteur conclut qu'il n'y a pas de biens et quitte. | P1 | **Fait** : les puces restent visibles au-dessus de l'état vide ; le bouton d'effacement est présent. |
| V4 | P-03 Fiche | Le prix et les conditions sont présents, mais le délai de réponse de l'agence n'apparaît qu'après l'envoi du formulaire. | Incertitude sur la suite, report du contact. | P1 | **Fait** : « Réponse de l'agence sous N h » affiché près des actions de contact. |
| V5 | P-10 Demande de visite | Les champs obligatoires ne sont pas distingués des champs facultatifs ; le bouton d'envoi est loin dans un formulaire long. | Erreurs de saisie, hésitation, abandon en cours de formulaire. | P1 | **Fait** : mention des champs obligatoires, `required` sur nom, WhatsApp, jour, moment et consentement, réassurance (visite gratuite, délai de réponse, confiance). |
| V6 | P-10 Demande de visite | Un visiteur qui ne veut pas remplir le formulaire n'a pas de sortie directe sur cet écran. | Perte d'un contact chaud. | P1 | **Fait** : bloc « Vous préférez échanger directement ? » avec WhatsApp prérempli. |
| V7 | P-11 Confirmation | La page remercie mais ne propose que « Voir d'autres biens » ; si le visiteur veut préciser sa demande, il doit retrouver le contact. | Refroidissement, demande non qualifiée. | P2 | **Fait** : WhatsApp et appel directs sous la confirmation. |
| V8 | P-05/P-10 | Le sélecteur de jour est un champ date natif ; le format d'affichage dépend du navigateur. | Confusion sur la date. | P2 | **Backlog** : composant de calendrier DIA (hors MVP et hors périmètre de cette branche). |
| V9 | P-02 | Pas de recherche par mot-clé libre. | Un visiteur qui cherche « Tokoin » doit passer par les filtres. | P2 | **Backlog** : ajouter `q` à `public_api.search_properties` et au contrat public. |
| V10 | P-03 | Sur mobile, la galerie occupe le premier écran et repousse les actions. | Contact moins accessible. | P0 (visuel) | Corrigé dans `design/refonte-ui-ux` ; cette branche-ci garde le comportement existant. À fusionner avant livraison. |

### Agence (back-office)

| # | Écran / étape | Friction observée | Effet probable | Priorité | Traitement |
|---|---|---|---|---|---|
| B1 | B-23 Visites | Aucune création directe depuis la liste : il faut passer par une demande ou connaître l'URL. | Une visite prise au téléphone n'entre pas dans l'outil ; perte de suivi. | P1 | **Fait** : bouton « Programmer une visite » visible pour les rôles qui ont `visit.create`. |
| B2 | B-06 Tableau de bord | Les tableaux montrent les lignes mais l'action de traitement est dans la fiche. | Un clic de plus pour chaque demande. | P2 | **Backlog** : ajouter une action de ligne « Traiter » quand la permission existe. |
| B3 | B-20 Demandes | Pas de recherche ni de tri par date. | File difficile à parcourir quand le volume monte. | P2 | **Backlog** : recherche par nom/numéro, tri date. |
| B4 | B-12 Créer un bien | Assistant en cinq étapes, sans barre d'actions persistante. | Abandon entre deux étapes, perte de contexte. | P2 | **Backlog** : barre d'actions collante et sauvegarde de brouillon réelle en E7. |
| B5 | B-45 Équipe | La désactivation d'un membre exige une confirmation ; c'est correct, mais l'impact (réaffectation des visites) est peu visible avant l'action. | Hésitation ou mauvaise manipulation. | P2 | **Backlog** : afficher le nombre de visites à réaffecter dans la confirmation. |
| B6 | Toutes les listes | Sur mobile, la création fréquente est en haut de page et non sous le pouce. | Geste supplémentaire, moins d'usage en déplacement. | P2 | **Backlog** : bouton flottant de création sur les listes concernées. |
| B7 | Notifications | Les e-mails ne partent pas encore (E7) : une demande peut rester sans réponse. | Perte de leads et de confiance. | P0 (E7) | **Hors branche** : brancher `/api/jobs/notifications` et l'adaptateur e-mail. |

## Principes appliqués

- **Réduire l'effort** : un clic vers une intention (V1), un retrait de filtre direct (V2), une sortie
  WhatsApp sans formulaire (V6/V7).
- **Rendre l'état visible** : filtres actifs, délai de réponse, champs obligatoires (V2, V4, V5).
- **Rassurer sans inventer** : réutiliser les faits du référentiel (visite gratuite, frais, « On ne paie
  jamais avant d'avoir visité »), jamais d'avis ou de note fictive.
- **Prévenir les erreurs** : `required`, messages reliés aux champs, conservation de la saisie après
  échec (déjà en place).
- **Respecter le contrôle** : chaque filtre peut être retiré ; le consentement reste une case non cochée
  par défaut ; aucune action irréversible sans confirmation.

## Ce qui est volontairement hors périmètre

- Le sticky call-to-action sur mobile et la refonte de la galerie relèvent de la branche design (V10).
- Les e-mails, le suivi avancé des conversions (événements par étape) et le paiement de visite sont E7/v1.
- Aucun faux témoignage, compteur de rareté ou urgence artificielle : le produit ne les fournit pas.

## Mesures à suivre

- `property_daily_stats` : vues de fiche, clics WhatsApp et demandes (déjà branchés avec `track`).
- À ajouter en E7 : démarrage et envoi du formulaire P-10, délai entre réception et première réponse de
  l'agence, taux de conversion demande → visite. Aucun cookie ni identifiant de session au MVP.
- Objectif de test : ne pas régresser sur les parcours existants ; `e2e/conversion.spec.ts` couvre les
  changement ci-dessus (12 parcours, deux viewports).

## Vérifications

- `e2e/conversion.spec.ts` : 12/12 sur build de production (360 px et 1280 px).
- Parcours existants touchés : `e2e/site-public.spec.ts`, `e2e/demande-de-visite.spec.ts`,
  `e2e/navigation-mvp.spec.ts`, `e2e/traiter-les-demandes.spec.ts` sur build de production.
- `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build` (voir `docs/journal.md`).
