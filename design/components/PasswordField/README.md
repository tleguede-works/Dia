# PasswordField

Champ de mot de passe avec bascule d'affichage et liste de règles.

**Fournit** : `label`, `showRules`, `hint`, `error`, `value`/`onChange`.

- Le bouton œil annonce son état (aria-pressed) ; ne jamais le retirer.
- Les règles sont affichées d'emblée, pas seulement après une erreur ; chaque règle respectée porte une coche et un texte, jamais la couleur seule.
- Autoriser le collage depuis un gestionnaire de mots de passe.
