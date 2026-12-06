# UI components

## Commands
- Lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Tests : `npm test`
- Build : `npm run build`

## Definition of Done
1. Le composant vit dans `src/components/dia/`, recréé sur MUI avec le nom, le rôle et les props de `design/components/<Nom>/README.md` et de `design/index.d.ts`.
2. Il montre chacun de ses états (listés dans son README) à 360 px et à 1280 px, en thème clair et en thème sombre.
3. Il n'utilise que les icônes de `design/icons/` et les tokens du thème.
4. `npm run lint`, `npx tsc --noEmit`, `npm test` et `npm run build` sortent avec le code 0.

## When Blocked
- Un composant du design system n'a pas de README ou son rôle est ambigu : arrête-toi, note la question dans `docs/decisions-agent.md` et prends le choix le plus simple et le plus proche de `design/README.md`.
- Un renommage, une fusion ou une prop ajoutée à un composant DIA s'écrit dans `docs/decisions-agent.md` (date, composant, changement, raison).
- Jamais : une icône hors de `design/icons/`, un composant MUI brut dans un écran quand un composant DIA existe, deux composants pour le même rôle.

## Component Set
- La liste des composants est fermée (68, `docs/plan.md`, section E5). Au MVP, seuls ceux qu'utilisent les écrans MVP sont construits ; `SlotPicker`, `PhoneCodeInput`, `BookingCard`, `PriceBreakdown`, `WeekCalendar`, `Calendar`, `InstallPrompt`, `OfflineBanner`, `PermissionMatrix` et `ConsentBanner` arrivent avec leur version (v1 et suivantes).
- Un écran se compose de composants DIA ; un composant MUI brut se range derrière un composant DIA avant d'être utilisé dans un écran.
- Chaque composant exporte un type `<Nom>Props` et n'écrit aucun texte français en dur : les libellés arrivent par props ou viennent de `src/i18n/fr.ts`.

## Screens
- Une seule action principale par écran : un seul `Button` `primary` ; l'action de recherche prend `accent`.
- Sur mobile, une action de création fréquente (« Ajouter un bien ») est toujours visible et sous le pouce (bouton flottant ou barre basse), jamais en bas d'une liste. Sur ordinateur, l'action principale est en haut à droite du `PageHeader`.
- Les demandes à traiter passent avant tout le reste sur le tableau de bord (B-06).
- Toute liste de biens, au back-office comme sur le site public, est faite de `PropertyCard` avec photo, pas d'un tableau.
- Le détail d'un bien commence par ses photos (`PhotoGallery`).
- Les photos d'exemple sont de vraies photos libres de droits de maisons, appartements et terrains sans personnes, dans `public/demo/` ; à défaut, le `Motif`. Une zone grise vide est interdite.
- Un état se montre en changeant les données fictives (`data-and-state.md §Demo states`) : aucun écran ne contient des vignettes en erreur ou en cours d'envoi « pour l'exemple ».
- Les actions interdites au rôle courant (G.2) sont masquées ; le masquage n'est pas une protection (`security.md §Authorization`).
- Les boutons ont un verbe à l'infinitif et un objet (« Réserver une visite »), jamais « OK » ni « Valider ».

## Public Site Trust
- La fiche P-03 montre sans clic : le prix, les conditions d'entrée (avance, caution, frais d'agence), l'identité de l'agence, le message « On ne paie jamais avant d'avoir visité », et les contacts WhatsApp et appel en un geste (`ContactActions`).
- La fiche ne montre aucun avis, note ni statistique inventés (`design/README.md`).

## Gates
```yaml
gates:
  - id: no-mui-icons
    rule: ui-components.md §Component Set
    on: "src/**/*.{ts,tsx}"
    forbid-import: "@mui/icons-material"
  - id: no-icon-pack-lucide
    rule: ui-components.md §Component Set
    on: "src/**/*.{ts,tsx}"
    forbid-import: "lucide-react"
  - id: no-icon-pack-react-icons
    rule: ui-components.md §Component Set
    on: "src/**/*.{ts,tsx}"
    forbid-import: "react-icons"
  - id: no-emoji-in-source
    rule: ui-components.md §Screens
    on: "src/**/*.{ts,tsx}"
    forbid: '[\uD83C-\uDBFF][\uDC00-\uDFFF]'
```
