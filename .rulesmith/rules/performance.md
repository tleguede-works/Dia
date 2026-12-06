# Performance

## Commands
- Build : `npm run build`
- Lint : `npm run lint`
- Tests : `npm test`
- Mesure de P-03 (dès T-36) : Lighthouse mobile, Slow 4G, processeur ralenti ×4, sur la fiche de démonstration

## Definition of Done
1. `npm run build` sort avec le code 0.
2. La fiche P-03 tient le budget de TRA-04 : LCP sous 3 s, JavaScript initial de 200 Ko compressés au plus, score Performance de 80 au moins.
3. Aucune page publique ne dépasse ce budget de plus de 20 % de JavaScript initial sans décision écrite dans `docs/decisions-agent.md`.
4. `npm run lint` et `npm test` sortent avec le code 0.

## When Blocked
- Le budget de P-03 est dépassé avec MUI : n'optimise pas à l'aveugle. Mesure (T-36), applique la décision L-5 la plus simple qui respecte le budget (pages publiques en HTML et variables CSS plutôt qu'en MUI), et note la mesure et le choix dans `docs/decisions-agent.md`.
- Jamais : désactiver le rendu côté serveur d'une page publique pour gagner du temps de build, ni retirer un état de chargement pour améliorer un score.

## Public Site Budget
- Cible : téléphone d'entrée de gamme, réseau 3G instable, 360 px. Le site public se rend côté serveur ; aucune page P-* ne dépend d'un chargement client pour afficher son contenu principal.
- Les pages P-* se mettent en cache par hôte (`'use cache'`, `cacheTag('host:' + host)`, `cacheLife('hours')`) ; les filtres dans l'URL restent rendus côté serveur.
- Une boundary `"use client"` se pose sur le plus petit sous-arbre qui a besoin d'interaction ; une boundary au niveau d'un layout envoie du JavaScript à tout le sous-arbre.
- Les composants lourds et réservés au back-office (assistant de bien, tableau, calendrier) ne se chargent jamais dans le JavaScript d'une page P-*.
- Un widget tiers (Turnstile) ne se charge que sur les formulaires P-05, P-06 et P-10, pas sur la fiche ni la liste.

## Images and Fonts
- `next/image` est en `unoptimized` et `sharp` n'est pas installé (ADR-11) : les variantes sont produites dans le navigateur avant l'envoi : `list` 480 px WebP 0,8 ; `detail` 1280 px WebP 0,8 ; `og` 1200×630 JPEG 0,8 pour la couverture seulement. Un original n'est pas conservé.
- Une image a toujours des dimensions ou un conteneur à ratio fixe (4:3 pour une `PropertyCard`) : aucun saut de mise en page.
- Une liste utilise la variante `list` ; une fiche la variante `detail` ; une image hors écran porte `loading="lazy"`, la photo de couverture de la fiche `priority`.
- Polices : latin de Figtree et de Fraunces en `font-display: swap`, servies depuis `public/fonts/` ; Noto Sans (≈ 170 Ko) ne se charge que si une lettre africaine apparaît.
- Au plus deux surfaces translucides empilées (`surface-glass` avec `blur-glass`).

## Data Access Cost
- Une page de liste ne lit pas plus de 20 biens (H.10) et ne renvoie que les colonnes de la carte ; la fiche ne lit pas les biens similaires avant le premier affichage.
- Un compteur journalier (`track`) ne bloque jamais l'affichage : il s'envoie après le rendu et échoue en silence côté visiteur, jamais côté serveur.
- Une requête par politique RLS reste indexée : `membership (user_id, agency_id)` est indexé (ADR-05).

## Measurement
- Lighthouse tourne en CI sur P-03 à chaque déploiement ; un échec du budget bloque le déploiement (ADR-18).
- Le JavaScript initial se lit dans la sortie de `npm run build` et dans le rapport Lighthouse ; il se mesure compressé.
