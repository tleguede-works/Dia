# FiltersDrawer

Panneau des filtres poussés : type, chambres, caractéristiques, budget.

**Fournit** : `variant` (`drawer` à droite sur ordinateur, `sheet` en bas sur mobile), `count` (nombre de résultats en direct), `onApply`, `onClear`, `onClose`, `inline` (aperçu sans voile).

- Le bouton principal affiche le nombre de résultats : « Afficher 128 résultats ».
- « Tout effacer » est toujours accessible dans le pied.
- Échap et clic sur le voile ferment ; le focus revient au bouton d'origine.
