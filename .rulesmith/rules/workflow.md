# Workflow

## Commands
- Tous les contrôles : voir `quality-gates.md §The Gate Table`
- Lancer le projet : `npm run dev`
- Règles d'une zone : l'index de `AGENTS.md`

## Definition of Done
1. Les gates de `quality-gates.md §The Gate Table` applicables à la tâche sortent avec le code 0.
2. Le commit cite l'ID de tâche de `docs/plan.md` (`T-41: …`).
3. Une ligne de `docs/journal.md` est ajoutée à la fin de chaque lot : date, lot, écrans faits, ce qui reste.
4. Un écran est vérifié à 360 px et à 1280 px et chacun de ses états de l'inventaire est atteignable avec les données fictives.

## When Blocked
- Une contradiction entre deux documents : le référentiel l'emporte, puis l'architecture, puis le plan. Note le choix dans `docs/decisions-agent.md` (date, question, choix, raison) et continue.
- Un trou qui bloque : tranche de la façon la plus simple et la plus cohérente avec le référentiel, note-le au même endroit.
- Jamais : modifier `docs/referentiel.md`, `docs/prd.md` ni `docs/architecture.md` ; signale à la place.

## Before Coding
1. Lis `AGENTS.md`, puis seulement les fichiers de règles de la zone touchée (index de `AGENTS.md`).
2. Lis la ligne de la tâche dans `docs/plan.md`, les écrans dans `docs/inventaire-ecrans.md` et les exigences dans `docs/referentiel.md`. Le référentiel fait foi.
3. Vérifie toute API de bibliothèque dans sa documentation à jour (Context7 ou la documentation officielle) avant de l'écrire ; les versions sont celles de `docs/architecture.md`, section 12.
4. Ne construis rien qui n'est pas au MVP (version indiquée dans le référentiel). Seule exception : les enums sont créés avec toutes leurs valeurs (T-20).

## Working Order
- Suis `docs/plan.md` dans l'ordre : E1 à E6. Une tâche T-xx = un commit.
- Avant de construire un espace (site public, back-office), écris en tête de `docs/journal.md` 5 à 10 lignes sur les principes de mise en page appliqués et pourquoi.
- Pense comme l'utilisateur à chaque écran : qui arrive ici, depuis où, que veut-il faire en premier ?
- Un paquet hors de la liste de la section 12 s'ajoute avec une ligne dans `docs/decisions-agent.md`.
- Un outil indisponible dans l'environnement (Docker, supabase local) est signalé comme `absent` ; ce que tu n'as pas pu exécuter ne se déclare jamais réussi.

## Code Hygiene
- Aucun code mort, aucun fichier temporaire, aucun `console.log` laissé dans un commit.
- Aucun texte provisoire en dehors de `src/i18n/fr.ts`.

## Rules Maintenance
- Une règle qui manque ou qui est fausse se corrige dans son fichier de règles, jamais dans le commentaire d'un commit ; un changement de règle exige une nouvelle approbation du propriétaire.
