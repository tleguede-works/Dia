# Design system

## Commands
- Lint (couleurs, polices en dur) : `npm run lint`
- Types : `npx tsc --noEmit`
- Tests (contraste de marque, tokens) : `npm test`

## Definition of Done
1. Aucune couleur, taille de police, ombre, rayon ni espacement n'est écrit en dur dans `src/app`, `src/components` ni `src/modules` : tout passe par le thème (gates ci-dessous).
2. Le composant ou l'écran est vérifié à 360 px et à 1280 px, en thème clair et en thème sombre.
3. Un test unitaire refuse une couleur de marque dont le contraste est inférieur à 4,5:1.
4. `npm run lint`, `npx tsc --noEmit` et `npm test` sortent avec le code 0.

## When Blocked
- Un token manque pour un besoin réel : arrête-toi, ne mets pas de valeur en dur ; ajoute le token à `design/tokens.json` et note l'ajout dans `docs/decisions-agent.md` (date, token, valeur, raison).
- Un contraste de 4,5:1 est impossible avec la couleur d'une agence : refuse la couleur dans B-53 avec un message ; ne l'assombris pas toi-même.
- Jamais : un `#hex`, un `rgb()` ou un `px` de police dans un composant ; une bibliothèque de style (Tailwind ou autre) ; un pack d'icônes.

## Tokens
- Le thème MUI est construit depuis `design/tokens.json` avec `cssVariables: true`, dans `src/theme/`, avec les modes « Harmattan » (clair) et « Nuit » (sombre). Les tokens ont les groupes `color`, `type`, `spacing`, `radius`, `shadow`, `duration`, `easing`, `blur`, `zIndex`.
- `src/theme/` est le seul dossier où une valeur de token est écrite ; une valeur ajustée se note dans `docs/decisions-agent.md`.
- `design/tokens.css`, `design/bundle.js` et `design/bundle.css` sont une implémentation de référence en lecture seule : ne les importe pas dans l'application.

## Colour
- Fond de page `surface-100` ; zones en creux `surface-200` ; cartes, champs et feuilles `surface-raised`. Texte `ink`, puis `ink-muted` ; `ink-subtle` seulement sur `surface-100` et `surface-raised`.
- `brand` porte l'action principale, les liens, la sélection et le focus ; `terre` est l'accent chaud (bouton de recherche, badge de compteur) ; en texte, `terre-ink`. `ochre` est une surbrillance, fond avec `on-ochre`, jamais en texte.
- Les statuts (`positive`, `attention`, `negative`) sont toujours accompagnés d'un mot et d'une icône (`StatusPill`) ; deux statuts ne se distinguent jamais par la teinte seule.
- Sur un fond coloré, le texte utilise le token `on-*`, jamais un blanc littéral : le thème sombre inverse ces valeurs.

## Type
- Titres de page, de section, de feuille et prix : famille `display` (Fraunces) via `display-xl`, `display-lg`, `display-md`, `price-lg`. Tout le reste : famille `sans` (Figtree).
- Texte courant `body` à 16 px au minimum, y compris dans un champ de saisie. Chiffres de prix, dates et tableaux : `tabular-nums`.
- Les polices sont servies depuis `design/fonts/` (copiées dans `public/fonts/`) avec `font-display: swap` ; Noto Sans ne se charge que si une lettre africaine apparaît.

## Space, radius, shadow
- Grille de 4 px (`space-1` à `space-16`) ; entre blocs, `space-6` et plus. Gouttière mobile `space-5`, tablette et plus `space-6` ; largeur de contenu maximale 1200 px.
- Rayons : `radius-pill` (boutons, chips, barre de recherche), `radius-lg` (cartes), `radius-xl` (feuilles, tiroirs, modales), `radius-md` (champs, créneaux).
- Ombres : `shadow-1` au repos, `shadow-2` au survol et pour la barre de recherche, `shadow-3` pour modale et tiroir, `shadow-sheet` pour la feuille basse. Un filet `line` remplace une bordure épaisse.

## Motion and glass
- Les barres fixes utilisent `surface-glass` avec `blur-glass` et retombent sur `surface-100` sans prise en charge du flou.
- Pression d'un bouton : échelle de 97 % en `duration-fast`. Tout mouvement s'arrête sous `prefers-reduced-motion` ; aucun mouvement ne porte une information absente ailleurs.

## Brand per agency
- `BrandThemeProvider` ne surcharge que `brand`, `brand-hover`, `brand-tint`, `on-brand` (et `focus`, qui suit `brand`) sur le conteneur du site, dans les deux thèmes. `terre`, `ochre` et les statuts appartiennent à DIA.
- `brand` doit atteindre 4,5:1 sur `surface-100` et `surface-raised`, et `on-brand` 4,5:1 sur `brand`. Le logo de l'agence remplace le nom DIA dans l'en-tête ; DIA reste dans le pied de page.

## Gates
```yaml
gates:
  - id: no-hex-color
    rule: design-system.md §Colour
    on: "src/{app,components,modules}/**/*.{ts,tsx}"
    forbid: "#[0-9A-Fa-f]{6}\\b|#[0-9A-Fa-f]{3}\\b"
  - id: no-rgb-color
    rule: design-system.md §Colour
    on: "src/{app,components,modules}/**/*.{ts,tsx}"
    forbid: 'rgba?\('
  - id: no-raw-font-size
    rule: design-system.md §Type
    on: "src/{app,components,modules}/**/*.{ts,tsx}"
    forbid: 'fontSize:\s*[0-9]'
  - id: no-raw-font-family
    rule: design-system.md §Type
    on: "src/{app,components,modules}/**/*.{ts,tsx}"
    forbid: 'fontFamily:\s*["'']'
  - id: no-raw-shadow
    rule: design-system.md §Space, radius, shadow
    on: "src/{app,components,modules}/**/*.{ts,tsx}"
    forbid: 'boxShadow:\s*["'']'
  - id: no-style-library
    rule: design-system.md §Tokens
    on: "src/**/*.{ts,tsx}"
    forbid-import: "styled-components"
```
