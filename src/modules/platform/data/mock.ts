import { getSeed, ROLE_IDS } from "@/lib/demo/seed";
import { ROLE_KEYS, type RoleKey } from "@/lib/permissions";
import { readDemoRole } from "@/server/demo-session";
import type { Ctx, MemberItem } from "../types";
import type { PlatformData } from "./contract";

const roleKeyOf = (roleId: string): RoleKey =>
  ROLE_KEYS.find((key) => ROLE_IDS[key] === roleId) ?? "agent";

// Le gestionnaire de démonstration est membre des deux agences ; les deux autres, de Demo Habitat.
const USER_OF_ROLE: Record<RoleKey, string> = {
  manager: "gestionnaire@demo-dia.test",
  secretary: "secretariat@demo-dia.test",
  agent: "agent@demo-dia.test",
};

export const mockPlatform: PlatformData = {
  async getSession() {
    const role = await readDemoRole();
    if (!role) return null;
    const seed = getSeed();
    const profile = seed.profiles.find((p) => p.email === USER_OF_ROLE[role])!;
    const memberships = seed.memberships
      .filter((m) => m.user_id === profile.user_id && m.is_active)
      .map((m) => {
        const agency = seed.agencies.find((a) => a.id === m.agency_id)!;
        return {
          agency: { id: agency.id, name: agency.name, slug: agency.slug },
          role: roleKeyOf(m.role_id),
          memberId: m.id,
        };
      });
    return {
      user: { id: profile.user_id, name: profile.full_name ?? "", email: profile.email ?? "" },
      memberships,
    };
  },

  async getContext(session, agencySlug) {
    const membership = session.memberships.find((m) => m.agency.slug === agencySlug);
    if (!membership) return null;
    const seed = getSeed();
    const agency = seed.agencies.find((a) => a.id === membership.agency.id)!;
    const settings = seed.settings.find((s) => s.agency_id === agency.id)!;
    const ctx: Ctx = {
      agency: {
        ...membership.agency,
        primaryColor: agency.primary_color,
        visitBookingMode: settings.visit_booking_mode,
      },
      userId: session.user.id,
      userName: session.user.name,
      memberId: membership.memberId,
      role: membership.role,
    };
    return ctx;
  },

  async listMembers(ctx) {
    const seed = getSeed();
    const members = seed.memberships
      .filter((m) => m.agency_id === ctx.agency.id)
      .map((m): MemberItem => {
        const profile = seed.profiles.find((p) => p.user_id === m.user_id)!;
        return {
          id: m.id,
          name: profile.full_name ?? "",
          email: profile.email ?? "",
          role: roleKeyOf(m.role_id),
          isActive: m.is_active,
          pendingInvitation: false,
        };
      });
    const pending = seed.invitations
      .filter((i) => i.agency_id === ctx.agency.id && !i.accepted_at && !i.revoked_at)
      .map((i): MemberItem => ({
        id: i.id,
        name: i.email,
        email: i.email,
        role: roleKeyOf(i.role_id),
        isActive: false,
        pendingInvitation: true,
      }));
    return [...members, ...pending];
  },

  async listAssignableAgents(ctx) {
    return (await mockPlatform.listMembers(ctx)).filter(
      (m) => m.isActive && !m.pendingInvitation && m.role === "agent",
    );
  },

  async getMember(ctx, memberId) {
    return (await mockPlatform.listMembers(ctx)).find((m) => m.id === memberId) ?? null;
  },

  async getOnboarding(ctx) {
    const seed = getSeed();
    const settings = seed.settings.find((s) => s.agency_id === ctx.agency.id)!;
    const members = seed.memberships.filter((m) => m.agency_id === ctx.agency.id);
    return [
      {
        id: "identity",
        done: Boolean(seed.agencies.find((a) => a.id === ctx.agency.id)?.primary_color),
      },
      { id: "visitMode", done: settings.visit_booking_mode !== "contact_only" },
      {
        id: "neighborhoods",
        done: seed.catalog.some((c) =>
          c.neighborhoods.some((n) => n.agency_id === ctx.agency.id && n.is_active),
        ),
      },
      { id: "team", done: members.length > 1 },
      {
        id: "firstProperty",
        done: seed.properties.some(
          (p) => p.agency_id === ctx.agency.id && p.status === "published",
        ),
      },
    ];
  },

  async getSettings(ctx) {
    const seed = getSeed();
    const agency = seed.agencies.find((a) => a.id === ctx.agency.id)!;
    const settings = seed.settings.find((s) => s.agency_id === agency.id)!;
    const domain = seed.domains.find((d) => d.agency_id === agency.id && d.is_primary)!;
    return {
      name: agency.name,
      slug: agency.slug,
      primaryColor: agency.primary_color,
      phone: agency.phone_e164,
      whatsapp: agency.whatsapp_e164,
      email: agency.email,
      address: agency.address_text,
      openingHours: agency.opening_hours,
      hostname: domain.hostname,
      visitBookingMode: settings.visit_booking_mode,
      defaultVisitFee: settings.default_visit_fee,
      responseDelayHours: settings.response_delay_hours,
      minPhotos: settings.min_photos,
      maxFeatured: settings.max_featured,
      timezone: settings.timezone,
      legalTexts: seed.legalTexts
        .filter((l) => l.agency_id === agency.id)
        .map((l) => ({ kind: l.kind, body: l.body })),
    };
  },

  async getProfile(ctx) {
    const profile = getSeed().profiles.find((p) => p.user_id === ctx.userId)!;
    return { name: profile.full_name ?? "", email: profile.email ?? "", phone: profile.phone_e164 };
  },
};
