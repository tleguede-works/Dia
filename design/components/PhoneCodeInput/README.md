# PhoneCodeInput

Connexion sans mot de passe : numéro puis code à usage unique.

**Fournit** : `step` (`phone` ou `code`), `prefix` (+228 par défaut), `digits` (6), `phone`, `resendIn` (secondes), `onSubmit(code)`, `onResend`.

- Le code se saisit case par case, avance seul, accepte la saisie automatique du SMS (`one-time-code`).
- Prévoir « Renvoyer le code » après le délai ; ne jamais bloquer l'utilisateur sans issue.
