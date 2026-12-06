import type { RoleKey } from "@/lib/permissions";

// Comptes de démonstration (E6, source `mock`) : valeurs évidemment fausses, sans lien avec une
// vraie personne (security.md §Secrets and Environment). La vraie authentification arrive en E7.
export const DEMO_PASSWORD = "Demo-Dia-2026";

export const DEMO_ACCOUNTS: Record<string, RoleKey> = {
  "gestionnaire@demo-dia.test": "manager",
  "secretariat@demo-dia.test": "secretary",
  "agent@demo-dia.test": "agent",
};
