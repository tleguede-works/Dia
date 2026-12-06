# Accessibility

## Commands
- Lint : `npm run lint`
- Tests : `npm test`
- Parcours (dès E6) : `npx playwright test --trace off`

## Definition of Done
1. Le contraste du texte atteint 4,5:1 sur le fond nommé par le token, dans les deux thèmes ; contours de champs et icônes porteuses de sens 3:1.
2. Chaque cible tactile mesure 44 px au moins à 360 px ; un test Playwright la mesure sur la page de test des composants.
3. Chaque contrôle s'utilise au clavier, dans l'ordre visuel, avec l'anneau de focus du thème (3 px, décalé de 2 px) visible sur toutes les surfaces.
4. `npm run lint` et `npm test` sortent avec le code 0.

## When Blocked
- Un contraste de 4,5:1 est inatteignable avec une couleur de marque d'agence : refuse la couleur avec un message dans B-53 ; n'assombris pas la couleur toi-même.
- Jamais : retirer l'anneau de focus, distinguer deux états par la couleur seule, désactiver le zoom, utiliser un texte de moins de 16 px dans un champ.

## When Writing
- Chaque champ a un libellé visible ; une erreur est reliée au champ par `aria-describedby`, et annoncée à l'envoi.
- Chaque état (statut d'un bien, d'une demande, d'une visite) porte un mot et une icône : `StatusPill`. La couleur est un renfort.
- Une icône seule porte un `aria-label` ; une icône à côté d'un texte est masquée aux lecteurs d'écran.
- Chaque photo a un texte alternatif utile (type de bien, quartier, pièce), jamais « image ».
- Un bouton qui n'est qu'une icône (fermer, menu, favori) a une zone tactile de 44 px même si l'icône est plus petite.
- Une feuille, un tiroir ou une modale piège le focus à l'ouverture, le rend au déclencheur à la fermeture et se ferme par Échap.
- Tout mouvement s'arrête sous `prefers-reduced-motion` ; aucun mouvement ne porte une information absente ailleurs.
- Un titre de page par écran (`h1`), une hiérarchie de titres sans saut, des repères (`header`, `nav`, `main`, `footer`).
- La langue du document est `fr` ; un texte en éwé ou en kabiyè porte `lang`.
- Le site public n'a aucun défilement horizontal à 360 px (TRA-05).

## When Reviewing
- Parcours le formulaire de P-10 et la connexion B-01 au clavier seul, thème sombre compris.
- Vérifie que le message d'échec d'une connexion ne dépend pas de la couleur et ne dit pas si l'e-mail existe.
