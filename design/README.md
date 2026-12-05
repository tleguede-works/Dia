DIA est le système de design d'une plateforme de visites immobilières pour les agences d'Afrique de l'Ouest, d'abord au Togo. Il vise la douceur d'une interface Apple, une chaleur de couleurs ancrée dans l'Afrique de l'Ouest, et une grande sobriété de contenu. Charger `tokens.css`, `components/bundle.css`, React 18, puis `components/bundle.js` (`window.DIA`).

## Principes

- Une page, une action principale : un seul `Button` `primary` par écran, l'action de recherche prend `accent`.
- Le calme d'abord : de grands rayons, des ombres en couches, beaucoup d'air (`space-6` et plus entre les blocs).
- Chaleur sans folklore : la culture se lit dans les couleurs (`brand` indigo d'adire, `terre`, `ochre`) et dans le `Motif` en disques concentriques, jamais dans des imitations de tissus.
- Mobile d'abord, réseau faible d'abord : chaque écran doit rester utile sur un petit téléphone et une connexion qui coupe.

## Voix et contenu

- Vouvoyer toujours (« Choisissez un jour et une heure »). Phrases courtes, casse de phrase, pas de point d'exclamation, jamais d'emoji.
- Boutons : un verbe à l'infinitif et l'objet : « Réserver une visite », « Annuler la visite », « Voir les 14 photos ». Jamais « OK » ni « Valider ».
- Dire ce qui se passe et ce qui suit : « Un code vous a été envoyé par SMS au +228 90 12 34 56. » ; « Vous êtes hors ligne. 2 actions seront envoyées dès le retour du réseau. » ; « Aucune visite pour l'instant. Choisissez un bien et réservez un créneau. »
- Erreurs : dire quoi corriger, sans accuser : « Cette adresse e-mail est incomplète. »
- Montants : `85 000 000 FCFA`, espace insécable entre les groupes de chiffres et avant « FCFA ». Loyers : `450 000 FCFA / mois`. Jamais de décimales.
- Dates et heures : « mardi 3 décembre », « 14 h 00 » (24 heures, espace insécable). Téléphones : `+228 90 12 34 56`.
- Aucun avis, note ni statistique inventés : n'afficher que des faits du bien et de la visite.

## Couleur

- Fond de page : `surface-100` ; zones en creux : `surface-200` ; cartes, champs et feuilles : `surface-raised`. Texte : `ink`, puis `ink-muted` ; `ink-subtle` seulement sur `surface-100` et `surface-raised`.
- `brand` (indigo d'adire) porte l'action principale, les liens, la sélection et le focus. Fond de bouton : `brand` avec `on-brand`. Sélection douce : `brand-tint`.
- `terre` (latérite) est l'accent chaud : bouton de recherche, badge de compteur, moments de marque. En texte, utiliser `terre-ink`. `ochre` (karité) est une surbrillance (« Nouveau », étoile) : fond avec `on-ochre`, jamais en texte.
- Statuts : `positive`, `attention`, `negative` sur leur `-tint`, toujours avec un mot et une icône (StatusPill). Ne jamais distinguer deux statuts par la teinte seule.
- Le thème sombre « Nuit » éclaircit `brand`, `terre` et les statuts et pose `on-*` en encre sombre : toujours passer par les tokens, jamais de blanc littéral sur un fond coloré.

## Typographie

- Titres de page, de section, de feuille et prix : famille `display` (Fraunces) via les styles `display-xl`, `display-lg`, `display-md`, `price-lg`. Tout le reste : famille `sans` (Figtree).
- Texte courant : `body` (16 px, jamais moins dans un champ de saisie). Aides et cellules denses : `body-sm`. Libellés et pastilles : `label`. Sur-titres : `overline` en capitales.
- Chiffres : `tabular-nums` pour prix, dates, tableaux ; `lining-nums` pour les prix en Fraunces.
- Les lettres des langues togolaises (ɛ, ɔ, ɖ, ŋ, ƒ, ɣ, ʋ…) ne sont pas dans Figtree ni dans la partie latine de Fraunces : elles tombent sur Noto Sans, chargé à la demande. Le rendu reste lisible, mais les glyphes diffèrent légèrement du reste du texte.

## Espacement, rayons, ombres

- Grille de 4 px : `space-1` à `space-16`. Gouttière mobile `space-5`, tablette et plus `space-6`. Largeur de contenu maximale 1200 px.
- Rayons : `radius-pill` pour boutons, chips, pastilles et barre de recherche ; `radius-lg` pour les cartes ; `radius-xl` pour feuilles, tiroirs, modales et blocs du motif ; `radius-md` pour champs et créneaux.
- Ombres : `shadow-1` au repos, `shadow-2` au survol et pour la barre de recherche, `shadow-3` pour modale et tiroir, `shadow-sheet` pour la feuille basse. Pas de bordure épaisse : un filet `line` suffit.

## Matière et mouvement

- Les barres fixes (TopBar, BottomBar) utilisent `surface-glass` avec `blur-glass` ; sans prise en charge du flou, elles retombent sur `surface-100`.
- Pression d'un bouton : échelle à 97 % en `duration-fast`. Apparition d'une feuille : `duration-slow` avec `ease-sheet`. Coche, favori et créneau choisi : `ease-spring`, un seul petit rebond.
- Tout mouvement s'arrête sous `prefers-reduced-motion`. Aucun mouvement ne porte une information qui n'existe pas ailleurs.

## Composition

- Disposition mobile d'abord, deux points de rupture : 640 px (tableaux en cartes, galerie à une image) et 1024 px (barre latérale fixe au lieu du tiroir).
- Site public : TopBar, SearchBar, grille de PropertyCard (1, 2 puis 3 colonnes). Espace agent : BottomBar. Back-office : Sidebar à gauche, TopBar, contenu.
- États : tout écran de liste prévoit `Skeleton` (chargement), `EmptyState` (vide), `OfflineBanner` (réseau coupé) et un message d'erreur avec action de reprise.
- Focus clavier : anneau `focus` de 3 px, décalé de 2 px, visible sur toutes les surfaces (3:1 minimum). Cibles tactiles de 44 px au moins.

## Iconographie

- Jeu d'icônes `Icon` maison : filaire 24 px, trait 1,75 px, extrémités arrondies, couleur `currentColor`. Pas d'emoji, pas de pictogrammes remplis, sauf le cœur actif d'un favori.
- L'icône accompagne le texte ; seule, elle porte un `aria-label`. Le logo de WhatsApp n'est pas reproduit : utiliser l'icône `message`.
- Le motif de marque (`Motif`) : disques concentriques et quarts de cercle, en grands aplats, jamais derrière du texte.
- Logo : aucun fichier de logo n'a été fourni. Le nom « DIA » se compose en `display` (Fraunces 700), suivi d'un point latérite cerclé d'ocre, comme dans la `Sidebar`.

## Thèmes par agence

Chaque agence peut poser sa couleur sur son site public. Surcharger `--brand`, `--brand-hover`, `--brand-tint` et `--on-brand` sur le conteneur du site, dans les deux thèmes ; `--focus` suit `--brand`. Vérifier : `brand` sur `surface-100` et `surface-raised` à 4,5:1 minimum, `on-brand` sur `brand` à 4,5:1. Ne pas surcharger `terre`, `ochre` ni les statuts : ils appartiennent à DIA. Le logo de l'agence remplace le nom DIA dans la TopBar ; DIA apparaît en pied de page.

## Pages de base, administration, calendrier, site public
- Toute erreur ou état global passe par SystemPage (404, 403, 500, maintenance, hors ligne) : un message, une sortie.
- Les pages d'accès (connexion, inscription, mot de passe oublié) se composent dans AuthCard avec TextField et PasswordField.
- Le back-office s'ouvre par PageHeader (fil d'Ariane, titre, une action principale), puis StatCard pour les compteurs ; pas de graphique tant que la structure ne l'exige pas.
- Les listes d'administration associent SearchField, Chip, DataTable et Pagination ; l'action de ligne ouvre un Menu, l'action destructive en dernier.
- Les dates se choisissent dans Calendar ; l'agenda des visites est WeekCalendar. Un état s'écrit toujours dans l'événement, la couleur n'est qu'un renfort.
- Le site d'une agence se compose de SiteHeader, Hero, PropertyCard, BookingCard, SiteFooter ; la couleur de l'agence ne remplace que les quatre variables de marque.
- Les droits d'un profil s'affichent dans PermissionMatrix, avec l'écart au profil de base marqué par un cadre ocre et un texte.

## Accessibilité

- Tous les textes tiennent 4,5:1 sur les fonds nommés dans leur note, dans les deux thèmes (vérifié) ; contours de champs et icônes porteuses de sens 3:1.
- Chaque état porte un mot ou une icône. Les champs ont un libellé visible, les erreurs sont reliées au champ (`aria-describedby`).
- Un thème à fort contraste (AAA) n'est pas encore fourni.

## Appareils et réseau

- Cible : téléphones d'entrée de gamme et 3G instable. Images en `loading="lazy"`, ratio fixe 4:3 pour éviter les sauts, poids réduit à l'envoi.
- Polices : 4 fichiers latins (≈ 160 Ko) chargés avec `font-display: swap` ; Noto Sans (≈ 170 Ko) ne se charge que si une lettre africaine apparaît.
- Ombres et flous sont peu coûteux ; ne pas empiler plus de deux surfaces translucides.
