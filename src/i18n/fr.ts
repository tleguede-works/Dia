export const fr = {
  common: {
    close: "Fermer",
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
