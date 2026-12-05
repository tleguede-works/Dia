# FormActions

Barre d’actions en bas d’un formulaire ; collante par défaut (`sticky`) pour rester visible pendant le défilement.

**Fournit** : `primaryLabel`, `secondaryLabel`, `destructiveLabel`, `note`, `dirty`, `loading`, `sticky`, `onPrimary`, `onSecondary`, `onDestructive`.

- Un seul bouton principal, nommé par son effet (« Publier », pas « Valider »).
- `dirty` affiche « Modifications non enregistrées » ; la suppression reste discrète (bouton fantôme) et à confirmer.
- Sous 640 px, les boutons passent en pleine largeur.
