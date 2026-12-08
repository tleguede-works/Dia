// Permissions du MVP et leur matrice par rôle système (docs/referentiel.md, G.2). `all` = toutes,
// `own` = siennes (G.3). Une permission absente d'un rôle est fermée (security.md §Tenant Isolation).
// L'interface masque ce qui est interdit ; le serveur revérifie toute action sensible.

export const ROLE_KEYS = ["manager", "secretary", "agent"] as const;
export type RoleKey = (typeof ROLE_KEYS)[number];

/** Rôle proposé par défaut à l'invitation d'un membre (B-44). */
export const DEFAULT_MEMBER_ROLE: RoleKey = "agent";

export type Scope = "all" | "own";

const MATRIX = {
  "property.read": { manager: "all", secretary: "all", agent: "all" },
  "property.create": { manager: "all", secretary: "all" },
  "property.update": { manager: "all", secretary: "all" },
  "property.publish": { manager: "all" },
  "property.archive": { manager: "all" },
  "property.feature": { manager: "all" },
  "property.confirm": { manager: "all", secretary: "all", agent: "own" },
  "property.exact_address": { manager: "all", secretary: "all", agent: "own" },
  "catalog.manage": { manager: "all" },
  "inquiry.read": { manager: "all", secretary: "all", agent: "own" },
  "inquiry.process": { manager: "all", secretary: "all", agent: "own" },
  "visit.read": { manager: "all", secretary: "all", agent: "own" },
  "visit.create": { manager: "all", secretary: "all" },
  "visit.assign": { manager: "all", secretary: "all" },
  "visit.cancel": { manager: "all", secretary: "all" },
  "visit.update_status": { manager: "all", secretary: "all", agent: "own" },
  "visit.be_assigned": { agent: "all" },
  "contact.read": { manager: "all", secretary: "all", agent: "own" },
  "contact.create": { manager: "all", secretary: "all" },
  "contact.update": { manager: "all", secretary: "all" },
  "contact.delete": { manager: "all" },
  "team.manage": { manager: "all" },
  "settings.manage": { manager: "all" },
} as const satisfies Record<string, Partial<Record<RoleKey, Scope>>>;

export type Permission = keyof typeof MATRIX;

/** Portée d'une permission pour un rôle, ou `null` quand elle est fermée. */
export function scopeOf(role: RoleKey, permission: Permission): Scope | null {
  const row: Partial<Record<RoleKey, Scope>> = MATRIX[permission];
  return row[role] ?? null;
}

export function can(role: RoleKey, permission: Permission): boolean {
  return scopeOf(role, permission) !== null;
}

export const PERMISSIONS = Object.keys(MATRIX) as Permission[];
