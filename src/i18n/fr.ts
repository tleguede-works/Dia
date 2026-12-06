export const fr = {
  common: {
    close: "Fermer",
    notProvided: "Non renseigné",
    unavailable: "non disponible",
    back: "Retour",
    breadcrumb: "Fil d'Ariane",
  },
  property: {
    areaUnit: "m²",
    beds: (n: number) => (n === 1 ? "1 chambre" : `${n} chambres`),
    baths: (n: number) => (n === 1 ? "1 salle de bain" : `${n} salles de bain`),
    photoCount: (n: number) => (n === 1 ? "Voir la photo" : `Voir les ${n} photos`),
    photoOf: (n: number, total: number) => `Photo ${n} sur ${total}`,
  },
  nav: {
    main: "Navigation principale",
    settings: "Réglages",
    site: "Menu",
    openMenu: "Ouvrir le menu",
    siteMenuTitle: "Navigation",
    topBar: "Barre de titre",
  },
  footer: {
    poweredBy: "Propulsée par DIA",
    legal: "Informations légales",
  },
  table: {
    photoColumn: "Photo",
  },
  uploader: {
    add: "Ajouter des photos",
    cover: "Photo principale",
    remove: (n: number) => `Retirer la photo ${n}`,
    uploading: "Envoi en cours",
    failed: "L'envoi a échoué. Retirez la photo et recommencez.",
    formats: "JPEG, PNG ou WebP, 10 Mo au plus par photo.",
    count: (n: number, max: number) => `${n} sur ${max} photos`,
    rejectedType: "Ce format n'est pas accepté. Choisissez une photo JPEG, PNG ou WebP.",
    rejectedSize: "Cette photo dépasse 10 Mo. Choisissez une photo plus légère.",
  },
  contact: {
    call: "Appeler",
    whatsapp: "Écrire sur WhatsApp",
  },
  pagination: {
    label: "Pagination",
    previous: "Page précédente",
    next: "Page suivante",
    page: (n: number) => `Page ${n}`,
    range: (from: number, to: number, total: number) => `${from}–${to} sur ${total}`,
  },
  filters: {
    title: "Filtres",
    clear: "Tout effacer",
    apply: (count: number) => (count === 1 ? "Afficher 1 résultat" : `Afficher ${count} résultats`),
  },
  stepper: {
    label: "Étapes",
    step: (current: number, total: number) => `Étape ${current} sur ${total}`,
  },
  menu: {
    open: "Ouvrir le menu",
  },
  field: {
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    passwordLabel: "Mot de passe",
    passwordRules: "Règles du mot de passe",
    ruleMinLength: "Au moins 8 caractères",
    ruleUppercase: "Une majuscule",
    ruleDigit: "Un chiffre",
    searchLabel: "Rechercher",
    searchClear: "Effacer la recherche",
  },
  brand: {
    // B-53 : une couleur illisible est refusée avec ce message, jamais modifiée.
    invalidColor: "Cette couleur n'est pas valide. Saisissez-la sous la forme #1F5C4D.",
    lowContrast:
      "Cette couleur est trop claire : le texte ne resterait pas lisible. Choisissez une couleur plus foncée.",
  },
  price: {
    perMonth: "/ mois",
    perYear: "/ an",
  },
} as const;
