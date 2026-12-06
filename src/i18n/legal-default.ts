// À VALIDER : juriste. Textes par défaut de la plateforme, affichés quand l'agence n'a rien publié
// (PUB-15). Provisoires : ils décrivent le fonctionnement réel du MVP (nom + WhatsApp, sans compte,
// consentement à l'envoi) mais n'ont pas de valeur juridique tant qu'un juriste ne les a pas relus.
/** Date de rédaction des textes provisoires ci-dessous. */
export const DEFAULT_LEGAL_UPDATED = "2026-12-06";

export type DefaultLegalSection = { id: string; title: string; body: readonly string[] };

export const DEFAULT_LEGAL_SECTIONS = {
  legal_notice: (agency: string): readonly DefaultLegalSection[] => [
    {
      id: "editeur",
      title: "Éditeur du site",
      body: [
        `Ce site est édité par l'agence ${agency}. Ses coordonnées figurent sur la page Contact.`,
      ],
    },
    {
      id: "hebergement",
      title: "Technique",
      body: ["Le site est fourni à l'agence par la plateforme DIA."],
    },
    {
      id: "annonces",
      title: "Annonces",
      body: [
        "Les biens présentés sont proposés par l'agence. Les prix et la disponibilité peuvent changer : l'agence les confirme avant toute visite.",
        "On ne paie jamais avant d'avoir visité.",
      ],
    },
  ],
  privacy: (agency: string): readonly DefaultLegalSection[] => [
    {
      id: "donnees",
      title: "Données que nous recueillons",
      body: [
        `Quand vous envoyez une demande à ${agency}, nous enregistrons votre nom, votre numéro WhatsApp, et le message ou la date de visite souhaitée que vous indiquez. Votre adresse e-mail est facultative.`,
      ],
    },
    {
      id: "usage",
      title: "Pourquoi",
      body: ["Ces données servent seulement à répondre à votre demande et à organiser une visite."],
    },
    {
      id: "consentement",
      title: "Votre consentement",
      body: [
        "Vous cochez une case avant l'envoi. La date et l'origine de votre consentement sont conservées.",
      ],
    },
    {
      id: "droits",
      title: "Vos droits",
      body: [
        "Vous pouvez demander à l'agence de corriger ou d'effacer vos données, en la contactant par téléphone ou par WhatsApp.",
      ],
    },
    {
      id: "suivi",
      title: "Suivi des visites du site",
      body: ["Le site compte les vues par jour, sans cookie ni identifiant personnel."],
    },
  ],
  terms: (agency: string): readonly DefaultLegalSection[] => [
    {
      id: "objet",
      title: "Objet",
      body: [
        `Ce site présente les biens de ${agency} et permet de lui envoyer une demande d'information ou de visite, sans compte.`,
      ],
    },
    {
      id: "visites",
      title: "Visites",
      body: [
        "Une demande de visite n'est pas une réservation : l'agence vous répond pour fixer un jour et une heure.",
      ],
    },
    {
      id: "paiement",
      title: "Paiement",
      body: ["Aucun paiement n'est demandé par ce site. On ne paie jamais avant d'avoir visité."],
    },
  ],
} as const;
