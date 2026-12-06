# Code review

## Commands
- Procédure de revue : celle du bloc « Project rules » de `AGENTS.md`
- Gates : voir `quality-gates.md §The Gate Table`

## Definition of Done
1. Le relecteur a lu chaque fichier modifié et cité pour chaque violation le fichier de règle et sa section (`fichier.md §Section`).
2. Chaque violation de gate bloquante est corrigée dans le commit.
3. Les gates de `quality-gates.md §The Gate Table` applicables ont été lancés, et ceux qui n'ont pas pu l'être sont déclarés `absents`.

## When Blocked
- Une règle est ambiguë pour le diff relu : signale-le avec la section citée ; ne tranche pas par préférence.
- Jamais : approuver un diff dont tu n'as pas lu chaque fichier, ou déclarer vérifié ce que tu n'as pas exécuté.

## When Reviewing
- Isolation : une table ou une fonction `public_api` nouvelle a RLS et sa politique, et ne renvoie que des colonnes publiques (`security.md §Public Access`).
- Adresse exacte : aucune lecture de `property_private_location` hors d'une fonction réservée à `property.exact_address`.
- Frontières : aucun import de l'intérieur d'un autre module ; aucun client Supabase dans un écran ; `SUPABASE_SECRET_KEY` seulement dans `src/server/admin/` (`architecture.md §Dependency Direction`).
- Design : aucune couleur, taille, ombre ou police en dur ; seulement des composants de `src/components/dia/` et des icônes de `design/icons/` (`design-system.md §Colour`, `ui-components.md §Component Set`).
- Écrans : une seule action principale ; liste de biens en cartes avec photo ; aucun état de démonstration affiché en plus du contenu réel (`ui-components.md §Screens`).
- Périmètre : rien qui n'est pas au MVP ; un enum de version ultérieure n'est pas utilisé dans le code MVP.
- Textes : tout texte vient de `src/i18n/fr.ts`, vouvoiement, aucun lorem ipsum ; un texte légal porte `// À VALIDER : juriste`.
- Tests : la logique nouvelle a ses tests et ils peuvent échouer (`testing.md §Status Gating`).
- Dépendances : un paquet hors liste est dans `docs/decisions-agent.md` (`dependency-security.md §Definition of Done`).
- Journal : un lot a sa ligne dans `docs/journal.md`.

## Severity
- Bloquant : fuite entre agences, adresse exacte exposée, secret dans le dépôt, gate en échec, contournement du hook.
- À corriger dans le commit : violation d'une règle de ce jeu qui n'a pas de gate.
- Note : amélioration sans règle citable ; elle ne bloque pas.
