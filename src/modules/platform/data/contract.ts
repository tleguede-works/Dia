import type {
  AgencySettingsView,
  Ctx,
  MemberItem,
  OnboardingStep,
  ProfileView,
  Session,
} from "../types";

/** Lectures du module platform (membres, agences, réglages). `mock` et `supabase` la respectent. */
export type PlatformData = {
  getSession(): Promise<Session | null>;
  /** `null` quand le membre n'appartient pas à l'agence : l'écran donne E-02. */
  getContext(session: Session, agencySlug: string): Promise<Ctx | null>;
  listMembers(ctx: Ctx): Promise<MemberItem[]>;
  /** Agents actifs assignables à une visite (`visit.be_assigned`). */
  listAssignableAgents(ctx: Ctx): Promise<MemberItem[]>;
  getMember(ctx: Ctx, memberId: string): Promise<MemberItem | null>;
  getOnboarding(ctx: Ctx): Promise<OnboardingStep[]>;
  getSettings(ctx: Ctx): Promise<AgencySettingsView>;
  getProfile(ctx: Ctx): Promise<ProfileView>;
};
