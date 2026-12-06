# Journal de construction

Une ligne par lot : date · lot · écrans faits · ce qui reste.

- 2026-12-05 · E1 (T-08 à T-13) · squelette Next.js 16, arborescence, proxy, clients Supabase, frontières lint · E2 en cours (règles Rule Smith).
2026-12-06 · T-14 à T-16 (E2) : règles Rule Smith approuvées, hook actif (violation testée : commit bloqué sans revue), CI GitHub Actions ajoutée (lint, types, format, vitest, duplication, audit, build ; job pgTAP sans objet avant E4). Gate couverture `absent` jusqu'à T-27. Reste : vérifier la CI rouge/verte sur GitHub, E3.
2026-12-06 · E3 (T-17, T-18) : 4 documents lus en entier, 10 réponses sourcées et 15 contradictions ou trous dans `docs/verification-e3.md` ; choix provisoires dans `docs/decisions-agent.md`. Reste : arbitrage de Thibaut sur les lignes 1 à 11, puis E4.
2026-12-06 · T-20, T-21 (E4) : 11 migrations (enums, 27 tables du MVP avec RLS, fonctions d'isolation, politiques de chaque table, buckets, permissions et rôles système, seed du catalogue) ; test pgTAP d'isolation 21/21 sur la base locale simulée. Reste : triggers (T-22), `public_api` (T-23), pgTAP complet (T-24), types (T-25), seed (T-26), couche données (T-27), CI base (T-28).
2026-12-06 · T-22 (E4) : triggers (référence, slug, transitions de statut et publication, mise en avant, photos, bien indisponible H.9, équipe, contacts H.5 et F.5, demandes F.2, visites F.3, notifications 3 à 10, fraîcheur H.3) ; pgTAP 70/70 sur la base locale simulée. Reste : `public_api` et pg_cron (T-23), types (T-25), seed (T-26), couche données (T-27), CI base (T-28).
2026-12-06 · T-23 (E4) : schéma `public_api` (9 fonctions MVP : lectures pour `anon`, `submit_inquiry` et `track` pour le rôle serveur seulement), limites de débit hachées, tâches pg_cron ; pgTAP 115/115 sur la base locale simulée. Reste : types générés (T-25), seed (T-26), couche données (T-27), CI base (T-28).
2026-12-06 · T-24 (E4) : test pgTAP de structure (27 tables, RLS et politique partout, aucun GRANT à `anon`, aucune vue, `public_api` en DEFINER à search_path vide) ; 123 tests pgTAP au total sur la base locale simulée.
