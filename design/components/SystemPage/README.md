# SystemPage

Pages d'erreur et d'état global (404, 403, 500, maintenance, hors ligne). Une page = un titre, une phrase d'explication, une sortie claire.

**Fournit** : `kind` (notfound, forbidden, error, maintenance, offline), `code` (affiche le 0 en disque concentrique), `title`, `text`, `detail` (heure de retour, référence d'incident), `actions`.

- Dire ce qui s'est passé, jamais « Erreur » seul ; ne jamais accuser la personne.
- Toujours une action de sortie : accueil, réessayer ou recherche.
- En maintenance, annoncer une heure de retour et rassurer sur les visites déjà réservées.
- `inline` réduit les marges pour l'intégrer à une zone de contenu plutôt qu'à une page entière.
