# SlotPicker

Deux étages : une rangée de jours à faire défiler, puis la grille des heures du jour choisi.

**Fournit** : `days` (`{id, dow, date, month, slots:[{t, taken}]}`), `defaultValue`/`value`, `onChange({day, slot})`.

- Les créneaux pris restent visibles, barrés et désactivés : on voit la disponibilité réelle.
- Heures au format « 14 h 00 ». Le fuseau est celui du bien.
