# Errors and loading states

## Commands
- Lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Build (détecte un accès à `params` hors `<Suspense>`) : `npm run build`
- Tests : `npm test`

## Definition of Done
1. Chaque flux de données a un état de chargement, un état vide, un état d'erreur et un état de succès, atteignables avec les données fictives (voir `data-and-state.md §Demo states`).
2. Aucun état de chargement n'est un indicateur sans fin : passé 10 s, l'écran affiche l'état d'attente dépassée avec une action « Réessayer ».
3. Chaque échec atteignable a un message que l'utilisateur peut exploiter, tiré de `src/i18n/fr.ts`.
4. `npm run lint`, `npx tsc --noEmit`, `npm test` et `npm run build` sortent avec le code 0.

## The Normalized Error Type
- Un seul type d'erreur franchit la frontière des modules vers l'interface ; il est défini une fois dans `src/lib/` et produit à un seul endroit, la fonction `data/` ou la Server Action qui reçoit l'erreur brute.
- Une erreur brute de Supabase, de Turnstile ou du fournisseur d'e-mail n'atteint jamais un composant.
- Le type est discriminé par `kind` : `network`, `validation` (avec `fields`), `unauthorized`, `forbidden`, `notFound`, `rateLimited`, `conflict`, `unknown`. Une variante jamais produite n'existe pas ; une variante produite mais absente se crée avant de l'utiliser.
- `forbidden` mène à la page E-02, `notFound` à E-01, `unknown` à E-03, une maintenance à E-04, un lien d'invitation ou de réinitialisation expiré à E-05.

## The Four States
- **Chargement** : un `Skeleton` à la forme du contenu remplacé (carte de bien, ligne de tableau), jamais un cercle seul à la place d'une grille de cartes.
- **Vide** : `EmptyState` avec une phrase qui dit ce qui se passe et ce qui suit, et une action quand elle existe (« Aucune demande pour l'instant. Partagez le lien de vos biens. »). Un résultat vide n'est jamais l'ancien résultat laissé à l'écran.
- **Erreur** : un message à l'utilisateur plus une action de reprise branchée sur le rechargement réel. Un échec se distingue toujours visuellement d'une attente.
- **Succès** : les données, qui peuvent être une liste vide (voir Vide).
- Le front public affiche l'état hors ligne avec `OfflineBanner` dès que le composant existe ; au MVP, un échec réseau sur P-02 conserve les résultats déjà affichés et ajoute le message.
- Un écran ne contient que l'état courant : les quatre états ne s'affichent jamais ensemble dans le contenu réel.

## Never Swallow
- Aucun bloc `catch` vide, aucun `catch` qui journalise sans que l'interface le signale.
- Un échec qui ne peut pas être montré porte un commentaire qui dit pourquoi et atteint quand même un journal.
- La Server Action d'envoi public (`submit_inquiry`) ne crée rien et affiche le message de H.10 quand le jeton Turnstile manque ou que la limite est dépassée.

## Mutation Feedback
- L'indicateur d'attente se place sur le bouton qui a déclenché l'action, jamais sur le formulaire entier : un formulaire qui devient un indicateur détruit la saisie.
- Le bouton est désactivé pendant l'envoi (garde contre le double envoi, utile sur réseau lent).
- L'échec s'affiche à côté du formulaire ou du contrôle ; une erreur de champ se rattache à son champ (`forms.md §Server Errors`).
- Une action qui échoue hors ligne est signalée ; elle n'est jamais perdue en silence.

## Retry Policy
- Ne réessaie que ce qu'un nouvel essai peut réparer : réseau coupé, limite de débit. Une erreur de validation ne se réessaie pas.
- Une limite de débit s'affiche « Trop de demandes, réessayez dans une heure. » ; aucun nouvel essai automatique en boucle serrée.
- Un nouvel essai automatique utilise un délai croissant plafonné ; la file de notifications fait 5 essais au plus.
- Un envoi non idempotent (demande, création de visite) n'est jamais réessayé automatiquement après un délai dépassé : l'utilisateur confirme.

## Recovery Surfaces
- `error.tsx` par segment de route seulement quand le message de reprise diffère ; sinon la frontière héritée suffit, car trois fichiers identiques dérivent.
- `not-found.tsx` pour tout identifiant dynamique qui peut ne pas résoudre (`/biens/[reference]/[slug]`, `/invitation/[token]`) : un identifiant inconnu donne E-01, pas un plantage ni un écran blanc. Un bien masqué ou archivé donne le même E-01.
- `loading.tsx` seulement quand l'attente est assez longue pour le justifier ; sur une route rapide, il ajoute un flash.
- Un hôte inconnu donne E-01 de la plateforme.

## User-Facing Messages
- Un message est cherché par `kind` dans `src/i18n/fr.ts`, jamais le `error.message` d'un service : il est en anglais, destiné à un développeur, parfois vide.
- Jamais de trace de pile, de code interne ni de détail de base de données à l'écran.
- La connexion, l'invitation et la réinitialisation renvoient le même message que l'adresse existe ou non (ACC-01, ACC-02).
- Voix : vouvoiement, phrases courtes, dire quoi corriger sans accuser (`design/README.md`, section Voix et contenu).

## When Blocked
- Une erreur dont la forme est inconnue (statut ou code absent du type) : arrête-toi, capture le corps et le statut exacts, et confirme le comportement réel avant d'étendre le type.
- Une limite ou une règle non documentée : arrête-toi et confirme-la dans le référentiel ; n'invente pas de seuil.
- Jamais : ajouter un `catch` générique qui masque la forme de l'erreur, deviner un mappage de champ, désactiver un chemin d'erreur pour passer un test.
