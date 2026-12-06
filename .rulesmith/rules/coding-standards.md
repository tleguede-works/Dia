# Coding standards

## Commands
- Types : `npx tsc --noEmit`
- Lint : `npm run lint`
- Format (modifie les fichiers) : `npm run format`
- Format (ne modifie pas) : `npx prettier --check .`

## Definition of Done
1. `npx tsc --noEmit` et `npm run lint` sortent avec le code 0.
2. `npx prettier --check .` sort avec le code 0.
3. Aucun `any`, aucune suppression d'erreur de type, aucun `console.log` n'est ajouté (gates ci-dessous).
4. Les tests de la logique ajoutée existent (`testing.md §What to Test`).

## When Blocked
- Une erreur de type est réelle mais le correctif touche une forme partagée (type généré, signature d'une fonction `data/`) : arrête-toi, vérifie `docs/referentiel.md` section E avant de changer la forme.
- Un type est incertain à une frontière (réponse d'un service, corps d'une requête) : type-le `unknown` et affine avec un schéma zod ; n'utilise pas `any`.
- Jamais : supprimer une erreur de type pour atterrir un commit, élargir un type pour faire taire le compilateur, désactiver une règle de lint pour tout le projet à cause d'un fichier.

## Type Safety
- TypeScript est en mode `strict` dans `tsconfig.json` ; le désactiver pour effacer une erreur est un défaut.
- `any` est interdit partout, tests compris : il désactive la vérification des types générés par Supabase. Utilise `unknown` et un schéma zod à la frontière.
- Aucun `@ts-ignore` ni `@ts-expect-error` ajouté pour passer un build.
- Un composant ou une fonction publique prend un objet typé nommé `<Nom>Props`, déclaré en `type`. Pas de type de paramètre anonyme en ligne.
- L'état asynchrone d'un écran est une union discriminée (`status: "loading" | "error" | "success"`), pas un tas de booléens.
- Une valeur d'enum métier est un type dérivé des types générés, pas une chaîne répétée.

## Naming
| Chose | Convention | Exemple | Pourquoi |
|---|---|---|---|
| fichier de composant | PascalCase | `PropertyCard.tsx` | un fichier, un composant, comme dans `design/components/` |
| autre fichier | kebab-case | `format-price.ts` | cherchable, sans ambiguïté de casse entre systèmes |
| props | `<Nom>Props` | `PropertyCardProps` | repérable au site d'appel |
| hook | `use` + camelCase | `useFilters` | le framework reconnaît les hooks par préfixe |
| gestionnaire d'événement | `handle` + action | `handleSubmit` | se distingue d'une valeur |
| constante de liste | UPPER_SNAKE_CASE | `PROPERTY_STATUSES` | une constante se distingue d'une variable |
| table, colonne, enum, permission | anglais, snake_case | `inquiry.preferred_period` | glossaire du référentiel, section D |
| clé de texte | namespacée par points | `inquiry.sent.title` | cherchable, sans collision |

## Magic Values
- Une valeur comparée ou utilisée plus d'une fois est une constante nommée : pas de `30`, `45`, `20` ou `'new'` répétés. Les seuils métier (fraîcheur J+30 et J+45, 20 biens par page, 30 photos, 10 Mo) sont des constantes nommées dans `src/lib/` ou dans leur module.
- Les statuts et enums viennent des types générés ; aucune chaîne `"published"` écrite à la main.
- Un ajout se fait d'abord dans le module canonique (`architecture.md §Centralized Concerns`), puis s'utilise.

## Dependencies
- Un paquet s'installe avec `npm install` ; `package.json` n'est pas édité à la main pour une dépendance. `package-lock.json` n'est jamais supprimé.
- Une bibliothèque par préoccupation : un seul moteur de date (dayjs), un seul de validation (zod), un seul de formulaire (react-hook-form).
- Les paquets interdits et leurs remplaçants sont dans `dependency-security.md §Banned`.

## File Organisation
- Dans un fichier : imports, constantes de niveau supérieur, types, puis fonctions.
- Un fichier de test est à côté du code testé (`testing.md §Structure & Naming`).
- Un commentaire dit pourquoi, pas quoi ; un texte légal porte `// À VALIDER : juriste`.

## Style
- Prettier formate le code (`.prettierrc.json` : largeur de 100, virgules finales) ; vérifié par `npx prettier --check .`.
- Aucun `console.log` dans le code livré ; un journal serveur passe par un module de journal unique et ne contient ni jeton, ni mot de passe, ni numéro complet.
- Aucun lorem ipsum ni donnée d'exemple qui ressemble à une vraie personne : des noms et numéros de démonstration évidents.

## Gates
```yaml
gates:
  - id: no-any
    rule: coding-standards.md §Type Safety
    on: "src/**/*.{ts,tsx}"
    forbid: ': any\b|as any\b|<any>'
  - id: no-ts-suppression
    rule: coding-standards.md §Type Safety
    on: "src/**/*.{ts,tsx}"
    forbid: '@ts-(ignore|expect-error|nocheck)'
  - id: no-console-log
    rule: coding-standards.md §Style
    on: "src/**/*.{ts,tsx}"
    forbid: 'console\.log'
  - id: no-lorem-ipsum
    rule: coding-standards.md §Style
    on: "src/**/*.{ts,tsx}"
    forbid: '[Ll]orem [Ii]psum'
  - id: no-hand-built-status-literal
    rule: coding-standards.md §Magic Values
    on: "src/app/**/*.{ts,tsx}"
    forbid: '=== "(published|archived|reserved)"'
```
