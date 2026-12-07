import type { RoleKey } from "@/lib/permissions";

export type AgencyRef = { id: string; name: string; slug: string };

/** Membre connecté : une ligne par agence dont il est membre actif (BO-23). */
export type Session = {
  user: { id: string; name: string; email: string };
  memberships: { agency: AgencyRef; role: RoleKey; memberId: string }[];
};

/** Contexte d'une requête du back-office : qui, dans quelle agence, avec quel rôle (G.1). */
export type Ctx = {
  agency: AgencyRef & {
    primaryColor: string | null;
    visitBookingMode: "contact_only" | "on_request" | "slots";
  };
  userId: string;
  userName: string;
  memberId: string;
  role: RoleKey;
};

export type MemberItem = {
  id: string;
  name: string;
  email: string;
  role: RoleKey;
  isActive: boolean;
  pendingInvitation: boolean;
};

export type OnboardingStep = {
  id: "identity" | "visitMode" | "neighborhoods" | "team" | "firstProperty";
  done: boolean;
};

export type AgencySettingsView = {
  name: string;
  slug: string;
  primaryColor: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  openingHours: string | null;
  hostname: string;
  visitBookingMode: "contact_only" | "on_request" | "slots";
  defaultVisitFee: number;
  responseDelayHours: number;
  minPhotos: number;
  maxFeatured: number;
  timezone: string;
  legalTexts: { kind: "legal_notice" | "privacy" | "terms"; body: string }[];
};

export type ProfileView = { name: string; email: string; phone: string | null };
