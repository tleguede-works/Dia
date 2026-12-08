// Libellés français des enums métier (glossaire, section D du référentiel) et teinte de leur pastille.
// Un statut porte toujours un mot et une icône ; la teinte n'est qu'un renfort (accessibility.md).
export type Tone = "neutral" | "info" | "attention" | "positive" | "negative";
type Label = { label: string; tone: Tone };

export const labels = {
  property: {
    draft: { label: "Brouillon", tone: "neutral" },
    published: { label: "Publié", tone: "positive" },
    reserved: { label: "Réservé", tone: "attention" },
    rented: { label: "Loué", tone: "info" },
    sold: { label: "Vendu", tone: "info" },
    archived: { label: "Archivé", tone: "neutral" },
    pending_review: { label: "En validation", tone: "attention" },
    changes_requested: { label: "À corriger", tone: "attention" },
    rejected: { label: "Refusé", tone: "negative" },
  },
  inquiry: {
    new: { label: "Nouvelle", tone: "attention" },
    qualified: { label: "Qualifiée", tone: "info" },
    converted: { label: "Convertie", tone: "positive" },
    refused: { label: "Refusée", tone: "negative" },
    closed: { label: "Close", tone: "neutral" },
  },
  visit: {
    assigned: { label: "Affectée", tone: "info" },
    to_reassign: { label: "À réaffecter", tone: "attention" },
    done: { label: "Effectuée", tone: "positive" },
    no_show: { label: "Client absent", tone: "negative" },
    cancelled: { label: "Annulée", tone: "negative" },
    pending_payment: { label: "En attente de paiement", tone: "attention" },
    confirmed: { label: "Confirmée", tone: "positive" },
    expired: { label: "Expirée", tone: "neutral" },
  },
  stage: {
    new: { label: "Nouveau", tone: "info" },
    visit_scheduled: { label: "Visite programmée", tone: "info" },
    visited: { label: "Visité", tone: "positive" },
    negotiating: { label: "En négociation", tone: "attention" },
    won: { label: "Conclu", tone: "positive" },
    lost: { label: "Perdu", tone: "neutral" },
  },
  kind: { information: "Question", visit_request: "Demande de visite" },
  period: { morning: "Matin", afternoon: "Après-midi", any: "Indifférent" },
  transaction: { rent: "Location", sale: "Vente" },
  consent: { web_form: "Formulaire web", oral: "Oral", account: "Compte" },
  contactEvent: {
    note: "Note",
    name_change: "Changement de nom",
    stage_change: "Changement d'étape",
    anonymized: "Anonymisation",
  },
  cancelReason: {
    visitor_request: "Demande du visiteur",
    visitor_late: "Visiteur en retard",
    agency: "Agence",
    agent_absent: "Agent absent",
    property_unavailable: "Bien indisponible",
    payment_expired: "Paiement expiré",
    other: "Autre",
  },
  featureCategory: {
    interior: "Intérieur",
    exterior: "Extérieur",
    security: "Sécurité",
    documents: "Documents",
  },
  featureType: { bool: "Oui ou non", number: "Nombre", text: "Texte" },
  visitMode: {
    contact_only: "Contact seul",
    on_request: "Visite gratuite sur demande",
    slots: "Visite sur créneaux",
  },
} as const satisfies Record<string, Record<string, Label | string>>;
