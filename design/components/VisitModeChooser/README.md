# VisitModeChooser

Choix, par agence, de ce que fait le bouton « visite » du site public : **Contact seulement**, **Visite gratuite sur demande** (MVP) ou **Visite payante en ligne** (V1).

**Fournit** : `value` (`contact`, `free`, `paid`), `onChange`, `disabled` (modes indisponibles, marqués « Bientôt »), `modes`.

- Chaque carte dit en une phrase ce que vivra le visiteur ; le choix est un groupe radio.
- Changer de mode n’annule pas les demandes déjà reçues : le dire dans l’écran qui l’utilise.
