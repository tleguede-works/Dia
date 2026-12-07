import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "@/modules/platform";

// Données communes aux tests des actions de biens (T-41), séparées pour garder chaque fichier de
// test sous la limite de taille.

export const settings = { minPhotos: 3, maxFeatured: 6, timezone: "Africa/Lome" };

export const session: Session = {
  user: { id: "user-1", name: "Gestionnaire Démo", email: "gestionnaire@demo-dia.test" },
  memberships: [],
};

export const context = (role: RoleKey, overrides: Partial<Ctx> = {}): Ctx => ({
  agency: {
    id: "agency-1",
    name: "Agence Démo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: "user-1",
  userName: "Gestionnaire Démo",
  memberId: "member-1",
  role,
  ...overrides,
});

export const property = (overrides: Record<string, unknown> = {}) => ({
  id: "property-1",
  status: "published",
  price: 45_000_000,
  photoCount: 4,
  typeName: "Villa",
  neighborhoodName: "Adidogomé",
  isFeatured: false,
  agentId: "member-1",
  ...overrides,
});

export const form = (overrides: Record<string, unknown> = {}) => ({
  title: "Villa à Adidogomé",
  transaction: "sale",
  typeId: "type-villa",
  neighborhoodId: "nb-adidogome",
  price: "45000000",
  period: "once",
  description: "",
  advanceMonths: "",
  depositMonths: "",
  featureIds: [],
  photoCount: 3,
  landmark: "",
  address: "",
  accessNotes: "",
  ...overrides,
});
