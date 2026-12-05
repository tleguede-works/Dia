# SearchBar

Le point d'entrée de la recherche : trois segments (lieu, quartier, budget) et un bouton rond latérite.

**Fournit** : `segments` (`{k, v}`), `onSegment(i)`, `onSearch`, `compact` (résumé sur la page de résultats).

- Chaque segment ouvre sa propre saisie ; le bouton « Plus de filtres » ouvre FiltersDrawer.
- Sur les résultats, passer en `compact` pour garder la recherche visible sans prendre la page.
