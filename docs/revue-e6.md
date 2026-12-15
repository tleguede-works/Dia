# Revue de fin E6 — back-office sur données fictives

Date : 2026-12-08, complétée le 2026-12-15. Périmètre : E6 (T-35 à T-47) et vérifications de
sortie, source `DIA_DATA_SOURCE=mock`. Depuis le 14/12/2026, la branche de référence est celle
des Codespaces (T-41 à T-47) ; le travail local T-41/T-42 est archivé dans la branche
`archive/local-t41-t42-20261212`.

## Écrans livrés

- **Site public (T-37, T-38)** : P-01 accueil, P-02 recherche, P-03 fiche, P-04 galerie, P-05
  question, P-06 envoyée, P-07 contact, P-08 pages légales, P-10 demande de visite, P-11 envoyée,
  C-08 menu.
- **Accès et cadre (T-35, T-39, T-40)** : B-01 à B-04, B-68, B-05 à B-09, pages E-01 à E-05,
  sélecteur de rôle de démonstration.
- **Biens (T-41)** : B-10 à B-16.
- **Demandes et visites (T-42)** : B-20 à B-23, B-25, B-26, B-29, B-67.
- **Contacts (T-43)** : B-30 à B-33, B-66.
- **Catalogue et quartiers (T-44)** : B-37 à B-42.
- **Équipe (T-45)** : B-43 à B-45.
- **Réglages (T-46)** : B-53 à B-56.

Les 59 écrans MVP de la section C de `docs/inventaire-ecrans.md` sont présents.

## Navigation (T-47)

`e2e/navigation-mvp.spec.ts` ouvre chaque écran MVP depuis son point d'entrée, à 360 px et à
1280 px : 12 routes publiques, 9 routes d'accès ou système, 42 routes du back-office. Chaque page
affiche son contenu principal et ne provoque aucun défilement horizontal. Le test passe sur le
build de production (`npm run build` puis `npm start`).

Le sélecteur de rôle fictif (gestionnaire, secrétariat, agent) est en place depuis T-39 ; il
permet de vérifier les permissions G.2 sans authentification réelle.

## Portes de qualité

| Porte | Résultat (contrôle du 15/12/2026) |
|---|---|
| `npm run lint` | 0 erreur (un avertissement préexistant hors `src/`) |
| `npx tsc --noEmit` | 0 erreur |
| `npm test` | 475 tests, 0 échec |
| `npm run build` | code 0 |
| Prettier | conforme |
| Duplication | 2,90 % (seuil 3 %) |
| Couverture | 87,4 % instructions, 82,0 % branches, 83,8 % fonctions, 90,6 % lignes |
| `npm run types:check` | à jour (avec `npx supabase` v3.5.0 local) |
| Playwright | sur build de production : site public 28/28 (dont le suivi `track`), navigation 6/6, parcours des tâches 12/12, 16/16, 14/14, 12/12, 24/24 ; sur `next dev` : `/composants` et sélecteur de rôle de démonstration (masqués en production) |
| Base (`npx supabase start`, migration + seed, `npx supabase test db`) | **passe** : 18 migrations + seed chargés, 137/137 tests pgTAP sur 5 fichiers (Docker disponible ; la CLI v2 du PATH ignore `config.jsonc`, utiliser `npx supabase` v3) |
| Base hébergée `dia-demo` | historique des migrations réaligné sur les 18 fichiers ; schéma vérifié identique au schéma local |

## Limites connues à la sortie d'E6

- **Aucune écriture réelle** : les Server Actions valident, revérifient les permissions et les
  transitions, puis annoncent « Démonstration : l'enregistrement n'est pas branché (E7) ». Le
  branchement `supabase` de la couche `data/` est le travail d'E7.
- **Session fictive** : cookie `dia_demo_role`, mot de passe de démonstration. La vraie
  authentification Supabase arrive en E7.
- **Photos** : `public/demo/` est vide ; les cartes et fiches affichent le motif de marque. Le
  budget JavaScript de P-03 a été mesuré à 236 Ko (+18 %, sous la tolérance de 20 %) ; L-5 reste
  à trancher après ajout de vraies photos.
- **Statut HTTP des fiches introuvables** : 200 avec la page E-01 (`docs/decisions-agent.md`,
  T-37), à revoir si le référencement l'exige.
- **Base de données** : migrations, RLS, `public_api`, seed et 137 tests pgTAP validés le
  15/12/2026 sur la pile Supabase locale (Docker, CLI v3.5). La base hébergée `dia-demo` a le même
  schéma (migrations alignées) mais aucune donnée (seed non chargé) et sa clé secrète dans
  `.env.local` est tronquée : les écritures réelles restent à brancher en E7.
- **Suivi `track`** : les vues de P-03 et les clics WhatsApp sont comptés via `/api/track`, sans
  cookie ni erreur visible (PUB-09, TRA-07) ; en source `mock`, les compteurs ne persistent pas.

## Suite

T-48 (revue visuelle de Thibaut, écran par écran) puis E7 : branchement Supabase, authentification
réelle, envoi des photos, notifications et `track`.
