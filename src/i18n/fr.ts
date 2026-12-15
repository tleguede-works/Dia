import { boTexts } from "./backoffice";
import { labels } from "./labels";
import { siteTexts } from "./site";

export const fr = {
  site: siteTexts,
  bo: boTexts,
  labels,
  common: {
    brand: "DIA",
    close: "Fermer",
    notProvided: "Non renseigné",
    unavailable: "non disponible",
    back: "Retour",
    breadcrumb: "Fil d'Ariane",
    yes: "Oui",
    no: "Non",
  },
  property: {
    areaUnit: "m²",
    beds: (n: number) => (n === 1 ? "1 chambre" : `${n} chambres`),
    baths: (n: number) => (n === 1 ? "1 salle de bain" : `${n} salles de bain`),
    photoCount: (n: number) => (n === 1 ? "Voir la photo" : `Voir les ${n} photos`),
    photoOf: (n: number, total: number) => `Photo ${n} sur ${total}`,
    priceMissing: "Prix à définir",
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
  copy: { action: "Copier", done: "Copié" },
  deadline: {
    today: "Aujourd'hui",
    tomorrow: "Demain",
    inDays: (n: number) => `Dans ${n} jours`,
    late: (n: number) => (n === 1 ? "En retard de 1 jour" : `En retard de ${n} jours`),
  },
  notification: { unread: "Non lue" },
  checklist: { count: (done: number, total: number) => `${done} sur ${total}`, done: "Fait" },
  visitMode: {
    soon: "Bientôt",
    contact: {
      title: "Contact seulement",
      text: "Le visiteur écrit ou appelle l'agence ; aucune demande de visite n'est proposée.",
    },
    free: {
      title: "Visite gratuite sur demande",
      text: "Le visiteur indique un jour et un moment ; l'agence le rappelle pour fixer la visite.",
    },
    paid: {
      title: "Visite payante en ligne",
      text: "Le visiteur choisit un créneau et règle les frais de visite en ligne.",
    },
  },
  form: { dirty: "Modifications non enregistrées", saving: "Enregistrement en cours" },
  reorder: {
    label: "Ordre des éléments",
    up: (label: string) => `Monter ${label}`,
    down: (label: string) => `Descendre ${label}`,
  },
  legal: { toc: "Sommaire", updated: (date: string) => `Mis à jour le ${date}` },
  system: {
    notfound: {
      title: "Cette page est introuvable",
      text: "Le lien est peut-être ancien ou le bien n'est plus proposé.",
    },
    forbidden: {
      title: "Vous n'avez pas accès à cette page",
      text: "Votre rôle ne permet pas cette action. Contactez le gestionnaire de votre agence.",
    },
    error: {
      title: "Un problème est survenu de notre côté",
      text: "Votre saisie n'est pas perdue. Réessayez dans un instant.",
    },
    maintenance: {
      title: "Maintenance en cours",
      text: "Les visites déjà demandées sont conservées. Le service revient bientôt.",
    },
    offline: {
      title: "Vous êtes hors connexion",
      text: "Vérifiez votre réseau, puis réessayez.",
    },
    reference: (digest: string) => `Référence de l'incident : ${digest}`,
    expiredLink: {
      title: "Ce lien n'est plus valide",
      text: "Il a expiré ou a déjà été utilisé. Demandez-en un nouveau pour continuer.",
    },
    actions: {
      home: "Retourner à l'accueil",
      retry: "Réessayer",
      login: "Aller à la connexion",
      newLink: "Demander un nouveau lien",
    },
  },
  auth: { aside: "Gérez vos biens, vos demandes et vos visites au même endroit." },
  toast: { region: "Notifications" },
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
