# AuthCard

Cadre des pages d'accès : connexion, inscription, mot de passe oublié, réinitialisation.

**Fournit** : `title`, `subtitle`, `children` (champs), `footer` (liens secondaires), `aside` (phrase du panneau), `brand`.

- Un seul bouton principal par écran ; les liens secondaires vont dans `footer`.
- Sous 720 px le panneau se réduit à une bande, le formulaire garde la priorité.
- Erreurs de connexion : message neutre, sans révéler si le compte existe.
- Le panneau est décoratif (aria-hidden) ; il ne porte aucune information.
