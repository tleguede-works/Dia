# DataTable

Données en lignes sur grand écran, en cartes sur mobile (`mode="auto"` bascule à 640 px).

**Fournit** : `columns` (`{key, label, align, num, render}`, la première colonne devient le titre de la carte), `rows` (avec un `id`, et `photo` ou `kind` pour l'image), `photo` (ajoute la colonne image : vignette 72×56 dans le tableau, 72×72 dans la carte), `mode`, `onRowClick`, `caption`.

- Pour une liste de biens, toujours activer `photo` : on reconnaît un bien à son image avant son titre. Sans `photo`, l'image du bien n'apparaît pas.
- Une ligne cliquable est atteignable au clavier (Tab, Entrée).
- Montants et dates alignés en chiffres tabulaires ; pas de défilement horizontal sur mobile.
- Aucune ligne ? Utiliser EmptyState à la place du tableau.
