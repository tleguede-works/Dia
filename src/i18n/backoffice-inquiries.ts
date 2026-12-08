// Textes du back-office pour les demandes (B-20 à B-22).
export const inquiryTexts = {
  title: "Demandes",
  columns: { contact: "Contact", property: "Bien", kind: "Type" },
  list: {
    emptyTitle: "Aucune demande",
    emptyText: "Les demandes envoyées depuis votre site apparaîtront ici.",
    filteredEmpty: "Aucune demande avec ce statut.",
  },
  detail: {
    backToList: "Retour aux demandes",
    contact: "Contact",
    property: "Bien",
    received: "Reçue le",
    message: "Message",
    noMessage: "Aucun message.",
    preferred: "Visite souhaitée",
    preferredDate: "Jour souhaité",
    preferredPeriod: "Moment",
    refusalReason: "Motif du refus",
    process: "Traiter la demande",
    convert: "Convertir en visite",
    visit: "Visite liée",
    openVisit: "Ouvrir la visite",
    openContact: "Ouvrir le contact",
    openProperty: "Ouvrir la fiche du bien",
    replyMessage: (propertyTitle: string) =>
      `Bonjour, je vous réponds au sujet de « ${propertyTitle} ».`,
  },
  process: {
    title: "Traiter la demande",
    action: "Décision",
    actions: { qualify: "Qualifier", refuse: "Refuser", close: "Clore" },
    reason: "Motif du refus",
    reasonHint: "Obligatoire pour refuser une demande.",
    submit: "Enregistrer la décision",
    done: "La demande est traitée.",
    terminal: "Cette demande est déjà terminée.",
    errors: {
      action: "Choisissez une décision.",
      reason: "Indiquez le motif du refus.",
    },
  },
} as const;
