# TextField

Champ de saisie à 48 px, texte à 16 px (pas de zoom automatique sur iOS), bordure `line-strong`.

**Fournit** : `label` (obligatoire), `hint`, `error`, `prefix`/`suffix`, `multiline`, et les attributs natifs (`inputMode`, `autoComplete`).

- Le libellé reste au-dessus du champ, jamais en placeholder seul.
- Un message d'erreur dit quoi corriger, avec l'icône d'alerte ; pas de rouge seul.
- `inputMode="numeric"` pour montants et téléphone.
