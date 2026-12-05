# Sheet

Surface superposée : `sheet` (bas, mobile), `drawer` (côté, ordinateur), `modal` (centre, confirmations).

**Fournit** : `title`, `variant`, `open`, `onClose`, `footer` (boutons), `children`, `inline` (aperçu).

- Échap et clic sur le voile ferment ; le focus entre dans la surface et revient ensuite.
- Pied : action principale à droite, annulation à gauche.
- Modale réservée aux confirmations courtes ; un formulaire long prend une page.
