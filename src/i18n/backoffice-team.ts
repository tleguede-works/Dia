// Textes du back-office pour l'équipe (B-43, B-44, B-45).
export const teamTexts = {
  title: "Équipe",
  list: {
    emptyTitle: "Aucun membre",
    emptyText: "Invitez un premier membre pour travailler à plusieurs.",
  },
  columns: { name: "Membre", email: "Adresse e-mail", role: "Rôle", state: "État" },
  states: {
    active: "Actif",
    inactive: "Désactivé",
    pending: "Invitation en attente",
  },
  invite: {
    title: "Inviter un membre",
    subtitle: "L'invitation est valable 7 jours. L'invité choisit son mot de passe.",
    email: "Adresse e-mail",
    role: "Rôle",
    submit: "Envoyer l'invitation",
    done: "L'invitation est envoyée.",
    duplicate: "Un membre ou une invitation utilise déjà cette adresse.",
    errors: {
      email: "Cette adresse e-mail est incomplète.",
      role: "Choisissez un rôle.",
    },
  },
  member: {
    title: "Modifier un membre",
    role: "Rôle",
    active: "Membre actif",
    submit: "Enregistrer",
    done: "Le membre est mis à jour.",
    resend: "Renvoyer l'invitation",
    resent: "L'invitation est renvoyée.",
    deactivate: "Désactiver le membre",
    reactivate: "Réactiver le membre",
    deactivateText:
      "Le membre perd l'accès à sa requête suivante. Ses visites à venir passent « à réaffecter ».",
    confirmTitle: "Désactiver ce membre ?",
    confirm: "Confirmer la désactivation",
    lastManager: "Le dernier gestionnaire actif ne peut pas être désactivé.",
    lastManagerRole: "Le dernier gestionnaire actif doit garder ce rôle.",
    self: "Vous ne pouvez pas vous désactiver vous-même.",
    errors: { role: "Choisissez un rôle.", active: "Choisissez l'état du membre." },
  },
  actions: { forbidden: "Votre rôle ne permet pas cette action." },
} as const;
