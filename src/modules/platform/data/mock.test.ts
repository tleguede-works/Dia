import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getSeed,
  MEMBER_AGENT_A,
  MEMBER_MANAGER_A,
  USER_MANAGER,
  USER_SECRETARY,
} from "@/lib/demo/seed";
import { AGENCY_HABITAT } from "@/server/public/fixtures-catalog";
import type { Ctx } from "../types";
import { mockPlatform } from "./mock";

const mocks = vi.hoisted(() => ({ readDemoRole: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/server/demo-session", () => ({ readDemoRole: mocks.readDemoRole }));

const seed = getSeed();
const habitat = seed.agencies.find((a) => a.id === AGENCY_HABITAT)!;
const settings = seed.settings.find((s) => s.agency_id === habitat.id)!;

const ctx = (overrides: Partial<Ctx> = {}): Ctx => ({
  agency: {
    id: habitat.id,
    name: habitat.name,
    slug: habitat.slug,
    primaryColor: habitat.primary_color,
    visitBookingMode: settings.visit_booking_mode,
  },
  userId: USER_MANAGER,
  userName: "Gestionnaire Démo",
  memberId: MEMBER_MANAGER_A,
  role: "manager",
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getSession", () => {
  it("renvoie null sans rôle de démonstration", async () => {
    mocks.readDemoRole.mockResolvedValue(null);
    expect(await mockPlatform.getSession()).toBeNull();
  });

  it("donne au gestionnaire ses deux agences", async () => {
    mocks.readDemoRole.mockResolvedValue("manager");
    const session = await mockPlatform.getSession();
    expect(session?.user.email).toBe("gestionnaire@demo-dia.test");
    expect(session?.memberships.map((m) => m.agency.slug).sort()).toEqual([
      "demo-foncier",
      "demo-habitat",
    ]);
    expect(session?.memberships.every((m) => m.role === "manager")).toBe(true);
  });

  it("limite le secrétariat à son agence", async () => {
    mocks.readDemoRole.mockResolvedValue("secretary");
    const session = await mockPlatform.getSession();
    expect(session?.user.email).toBe("secretariat@demo-dia.test");
    expect(session?.memberships.map((m) => m.agency.slug)).toEqual(["demo-habitat"]);
  });
});

describe("getContext", () => {
  it("construit le contexte d'une agence où l'on est membre", async () => {
    mocks.readDemoRole.mockResolvedValue("manager");
    const session = (await mockPlatform.getSession())!;
    const result = await mockPlatform.getContext(session, "demo-habitat");
    expect(result?.agency.id).toBe(habitat.id);
    expect(result?.role).toBe("manager");
    expect(result?.agency.visitBookingMode).toBe(settings.visit_booking_mode);
  });

  it("renvoie null pour une agence où l'on n'est pas membre", async () => {
    mocks.readDemoRole.mockResolvedValue("secretary");
    const session = (await mockPlatform.getSession())!;
    expect(await mockPlatform.getContext(session, "demo-foncier")).toBeNull();
  });
});

describe("membres", () => {
  it("liste les membres actifs et les invitations en attente", async () => {
    const members = await mockPlatform.listMembers(ctx());
    expect(members.some((m) => m.id === MEMBER_MANAGER_A && !m.pendingInvitation)).toBe(true);
    expect(members.some((m) => m.id === MEMBER_AGENT_A && m.role === "agent")).toBe(true);
    expect(members.some((m) => m.pendingInvitation)).toBe(true);
  });

  it("ne propose que les agents actifs comme assignables", async () => {
    const agents = await mockPlatform.listAssignableAgents(ctx());
    expect(agents.length).toBeGreaterThan(0);
    expect(agents.every((agent) => agent.role === "agent" && agent.isActive)).toBe(true);
    expect(agents.every((agent) => !agent.pendingInvitation)).toBe(true);
  });

  it("retrouve un membre par son identifiant, ou null", async () => {
    expect((await mockPlatform.getMember(ctx(), MEMBER_AGENT_A))?.role).toBe("agent");
    expect(await mockPlatform.getMember(ctx(), "inconnu")).toBeNull();
  });

  it("ne renvoie que les membres de l'agence du contexte", async () => {
    const foncier = await mockPlatform.listMembers(
      ctx({ agency: { ...ctx().agency, id: "00000000-0000-4000-8000-0000000000b2" } }),
    );
    expect(foncier).toHaveLength(1);
    expect(foncier[0]?.name).toBe("Gestionnaire Démo");
  });
});

describe("onboarding", () => {
  it("marque les étapes accomplies du seed", async () => {
    const steps = await mockPlatform.getOnboarding(ctx());
    expect(steps.map((step) => step.id)).toEqual([
      "identity",
      "visitMode",
      "neighborhoods",
      "team",
      "firstProperty",
    ]);
    expect(steps.every((step) => step.done)).toBe(true);
  });
});

describe("getSettings", () => {
  it("renvoie l'identité, l'hôte et les règles de l'agence", async () => {
    const view = await mockPlatform.getSettings(ctx());
    expect(view.name).toBe(habitat.name);
    expect(view.slug).toBe(habitat.slug);
    expect(view.hostname).toBe("demo-habitat.localhost");
    expect(view.minPhotos).toBe(3);
    expect(view.maxFeatured).toBe(6);
    expect(view.timezone).toBe("Africa/Lome");
    expect(Array.isArray(view.legalTexts)).toBe(true);
  });
});

describe("getProfile", () => {
  it("renvoie le profil du membre connecté", async () => {
    const profile = await mockPlatform.getProfile(ctx());
    expect(profile.email).toBe("gestionnaire@demo-dia.test");
    expect(profile.name).toBe("Gestionnaire Démo");
  });

  it("suit l'utilisateur du contexte", async () => {
    const profile = await mockPlatform.getProfile(
      ctx({ userId: seed.profiles.find((p) => p.email === "secretariat@demo-dia.test")!.user_id }),
    );
    expect(profile.email).toBe("secretariat@demo-dia.test");
    expect(USER_SECRETARY).not.toBe(USER_MANAGER);
  });
});
