# Mission : construire DIA jusqu'à la fin des interfaces du MVP

Tu es l'agent de code du projet DIA. Thibaut, le développeur et propriétaire du projet, te confie ce dossier et ne veut plus intervenir avant que **toutes les interfaces du MVP** soient construites et navigables. Travaille en autonomie, proprement, et ne t'arrête qu'aux points d'arrêt listés plus bas.

## 1. Ce que contient ce dossier

| Chemin | Contenu | Rôle |
| --- | --- | --- |
| `AGENTS.md` | Règles du projet : périmètre, conventions, commandes, interdits | À relire avant chaque étape |
| `docs/referentiel.md` | Source unique : versions, exigences, écrans, glossaire, schéma, états, permissions, règles chiffrées, notifications, ADR, critères d'acceptation | **Fait foi** en cas de doute |
| `docs/prd.md` | Le quoi et le pourquoi (98 exigences, 51 au MVP) | Besoin |
| `docs/inventaire-ecrans.md` | Les 120 écrans (59 au MVP), leurs points d'entrée, leurs états | Écrans à construire |
| `docs/architecture.md` | Le comment : arc42, 42 tables, 22 ADR, dépôt, bibliothèques et versions | Choix techniques |
| `docs/plan.md` | Les étapes E0 à E8 et les tâches T-01 à T-68 | Ordre de travail |
| `design/` | Export du design system « DIA » : `tokens.json` et `tokens.css`, `README.md` (principes), `components/*/README.md` (68 composants et leurs props), `index.d.ts` (types des props), `icons/*.svg` (53 icônes), `fonts/` (Figtree, Fraunces, Noto Sans), `bundle.js` et `bundle.css` (implémentation de référence en React pur) | Point de départ du design |

Dans les documents exportés, le mot « Doc » seul désigne un lien vers un autre document de `docs/` (le lien n'a pas survécu à l'export).

## 2. Ordre de lecture

1. `AGENTS.md`
2. `docs/referentiel.md` en entier
3. `docs/architecture.md` en entier, puis `docs/plan.md`
4. `docs/prd.md` et `docs/inventaire-ecrans.md`
5. `design/README.md`, puis `design/tokens.json` et les `design/components/*/README.md`

Ne commence aucun code avant d'avoir tout lu.

## 3. Ce que tu fais, dans l'ordre

Suis `docs/plan.md`, étapes **E1 à E6**, avec les adaptations ci-dessous. Elles priment sur le plan.

### E0 (préparation) : ce qui reste à Thibaut

Le nom de domaine DIA (L-2), le fournisseur d'e-mail (L-1) et les comptes Vercel, Supabase et Turnstile ne bloquent pas E1 à E6. Utilise des valeurs factices dans `.env.local` : `NEXT_PUBLIC_ROOT_DOMAIN=dia.localhost`, `NEXT_PUBLIC_APP_HOST=app.localhost:3000`. Crée toi-même `.env.example` (T-06) à partir de `docs/architecture.md` §7. `AGENTS.md` existe déjà : complète-le si une tâche l'exige, sans le contredire.

### E1 : squelette

Fais T-08 à T-13 dans le dossier courant. Le dossier n'est pas vide : il contient déjà `docs/`, `design/`, `AGENTS.md` et ce fichier. Initialise Next.js 16 sans les écraser. Initialise Git si ce n'est pas fait.

### E2 : Rule Smith et CI (**point d'arrêt n° 1**)

Rule Smith est l'outil de Thibaut. Il écrit les règles de code du projet et installe un hook de revue obligatoire avant chaque commit. Vérifie s'il est déjà installé (règles commitées et hook présent).
- S'il ne l'est pas, **arrête-toi** et demande à Thibaut de l'activer. C'est la seule intervention que tu lui demandes avant la fin d'E6.
- Une fois Rule Smith actif, fais T-16 (CI GitHub Actions), puis continue sans attendre.

### E3 : vérification de compréhension

Ne pose pas les 10 questions à Thibaut. Écris tes réponses dans `docs/verification-e3.md`, chacune avec sa section du référentiel. Liste ensuite les contradictions ou trous que tu trouves.
- Si un trou bloque, tranche-le de la façon la plus simple et la plus cohérente avec le référentiel. Note ce choix dans `docs/decisions-agent.md` (date, question, choix, raison).
- Ne modifie jamais `docs/referentiel.md`, `docs/prd.md` ni `docs/architecture.md` : signale.

### E4 : schéma, droits, types, seed et couche d'accès fictive

Fais T-20 à T-28 entièrement, avec la base Supabase **locale** (`supabase start`). Les listes de départ (L-3) ne sont pas validées : utilise celles de la section H.11 du référentiel.

### E5 : design system sur MUI

Fais T-30 à T-34. Thibaut n'a pas besoin d'exporter quoi que ce soit (T-29) : les tokens, les icônes et les polices sont déjà dans `design/`. Copie-les dans le dépôt selon `docs/architecture.md` §11.

### E6 : toutes les interfaces du MVP

Fais T-35 à T-47, lot par lot, dans l'ordre du plan.
- **Ne t'arrête pas après chaque lot** pour une revue : Thibaut fera la revue d'ensemble à la fin (T-48).
- À la fin de chaque lot : commit (revue Rule Smith passée), une ligne dans `docs/journal.md` (date, lot, écrans faits, ce qui reste), vérification à 360 px et à 1280 px.
- Mesure la performance (T-36) avant le site public. Si P-03 dépasse le budget de `docs/architecture.md` (ADR-18) avec MUI, applique la décision L-5 la plus simple qui le respecte, et note-la dans `docs/decisions-agent.md`.

### Fin : **point d'arrêt n° 2**

Quand les 59 écrans MVP sont construits, que la navigation complète passe (T-47) et que le lint, les types et les tests sont verts : arrête-toi. Écris `docs/revue-e6.md` avec :
- la liste des écrans et leur route ;
- comment lancer le projet et se connecter avec chaque rôle fictif ;
- les choix de design que tu as faits ;
- les décisions prises seul ;
- ce que Thibaut doit regarder en priorité.

Tu ne passes pas à E7 (branchement des vraies fonctionnalités) sans son accord.

## 4. Le design : tu as la main, dans un cadre

Thibaut n'est pas satisfait des maquettes faites jusqu'ici. Elles ne sont volontairement pas dans ce dossier. **Tu conçois toi-même l'interface.** Le design system de `design/` est ton point de départ, pas une contrainte figée.

Ce qui est fixé :
- Les **tokens** de `design/tokens.json` (couleurs claires et sombres, typographies Figtree et Fraunces, rayons, ombres, espacements) passent par le thème MUI (`cssVariables: true`). Aucune couleur, taille ou police écrite en dur. Tu peux ajuster une valeur de token si c'est justifié ; note-le dans `docs/decisions-agent.md`.
- La **liste des composants** et leurs rôles (`design/components/*/README.md`, `design/index.d.ts`). Tu les recrées sur MUI dans `src/components/dia/`. Tu peux améliorer leur rendu et compléter leurs props. Ne fusionne ni ne renomme sans le noter.
- Les **icônes** de `design/icons/`, un seul jeu dans toute l'application. Pas de pack d'icônes tiers.
- La **direction visuelle** (`design/README.md`) :
    - la douceur d'une interface Apple : air, grands rayons, ombres en couches ;
    - une chaleur ancrée en Afrique de l'Ouest ;
    - une seule action principale par écran ;
    - pensé d'abord pour un téléphone de 360 px sur réseau lent.

Ce que tu dois faire mieux que les maquettes précédentes :
- **Pense comme l'utilisateur à chaque écran.** Qui arrive ici, depuis où, que veut-il faire en premier ? Place les éléments là où il les attend.
    - Sur mobile, une action de création fréquente (« Ajouter un bien ») est toujours visible et sous le pouce, jamais en bas d'une liste.
    - Sur ordinateur, l'action principale est en haut à droite de l'en-tête de page.
    - Les demandes à traiter passent avant tout le reste sur le tableau de bord.
- **L'immobilier se vend par l'image.**
    - Toute liste de biens, au back-office comme sur le site public, est faite de cartes avec photo, pas d'un tableau.
    - Le détail d'un bien commence par ses photos.
    - Utilise de vraies photos d'exemple libres de droits (maisons, appartements, terrains, sans personnes), stockées dans `public/demo/`, ou à défaut les illustrations du composant `Motif`. Jamais une zone grise vide.
- **Un écran montre un état, pas un catalogue d'états.** Les variantes (chargement, vide, erreur, envoi en cours) se voient en changeant les données fictives ou par un paramètre de démo, jamais toutes affichées en même temps dans le contenu réel. Exemple : un sélecteur de photos ne montre pas des vignettes en erreur et en cours d'envoi « pour l'exemple ».
- **La confiance d'abord sur le site public.**
    - Prix et conditions d'entrée (caution, avance, frais d'agence) visibles sans cliquer.
    - Identité de l'agence visible.
    - Message clair : on ne paie jamais avant d'avoir visité.
    - Contact WhatsApp et appel en un geste.
- **Inspire-toi des meilleurs**, sans copier :
    - Airbnb pour la recherche : barre compacte, puis filtres dans un tiroir ;
    - les bons back-offices SaaS pour les listes, les filtres et les formulaires en étapes ;
    - les applications bancaires mobiles africaines pour la clarté sur réseau lent.

Avant de construire chaque espace (site public, back-office), écris en tête de `docs/journal.md` 5 à 10 lignes : les principes de mise en page que tu appliques à cet espace et pourquoi.

## 5. Textes

`docs/textes-mvp.md` n'existe pas encore (T-68). Écris des textes provisoires, clairs et courts, en français, dans `src/i18n/fr.ts` : boutons, états vides, erreurs, e-mails, messages WhatsApp préremplis. Marque chaque texte légal avec un commentaire `// À VALIDER : juriste`. Pas de lorem ipsum.

## 6. Règles de conduite

- Respecte `AGENTS.md` et les règles Rule Smith. Ne contourne jamais le hook de revue (`--no-verify` est interdit).
- Petits commits, un par tâche ou par lot cohérent, avec l'ID de tâche dans le message (ex. `T-41: liste des biens en cartes`).
- Vérifie toute API de bibliothèque dans sa documentation à jour (Context7 si tu l'as) avant de l'utiliser. Les versions sont fixées dans `docs/architecture.md` §12.
- Pas de dépendance hors de la liste du §12 sans la noter dans `docs/decisions-agent.md`.
- En cas de doute entre deux documents : le référentiel l'emporte, puis l'architecture, puis le plan.
