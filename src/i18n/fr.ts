export const fr = {
  common: {
    close: "Fermer",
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
