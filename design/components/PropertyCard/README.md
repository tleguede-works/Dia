# PropertyCard

La carte de résultat : photo, prix, titre, quartier, trois repères.

**Fournit** : `photo` (sinon motif), `title`, `district`, `city`, `price` (FCFA, affiché en « 85 000 000 FCFA »), `per` (« / mois » pour une location), `beds`, `baths`, `area`, `tag`, `layout` (`grid` ou `list`), `favorite`, `onFavorite`, `onClick`.

- Le prix passe en premier, en police d'affichage ; toujours en FCFA.
- Photos en 4:3, `loading="lazy"`, poids réduit pour les réseaux lents.
- Pas de note ni d'avis fictifs : seulement des faits du bien.
