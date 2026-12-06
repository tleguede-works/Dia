import { describe, expect, it, vi } from "vitest";
import {
  MEMBER_AGENT_A,
  MEMBER_MANAGER_A,
  MEMBER_SECRETARY_A,
  USER_AGENT,
  USER_MANAGER,
  USER_SECRETARY,
} from "@/lib/demo/seed";
import { AGENCY_FONCIER, AGENCY_HABITAT } from "@/server/public/fixtures-catalog";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx } from "./platform";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

const { mockCatalog } = await import("./catalog/data/mock");
const { mockCrm } = await import("./crm/data/mock");
const { mockNotifications } = await import("./notifications/data/mock");

const ctx = (role: RoleKey, agency = AGENCY_HABITAT): Ctx => ({
  agency: {
    id: agency,
    name: "Demo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: { manager: USER_MANAGER, secretary: USER_SECRETARY, agent: USER_AGENT }[role],
  userName: "Démo",
  memberId: { manager: MEMBER_MANAGER_A, secretary: MEMBER_SECRETARY_A, agent: MEMBER_AGENT_A }[
    role
  ],
  role,
});

describe("portée « siennes » du back-office (G.3)", () => {
  it("montre toutes les demandes au gestionnaire et seulement celles de ses biens à l'agent", async () => {
    const all = await mockCrm.listInquiries(ctx("manager"), {});
    const own = await mockCrm.listInquiries(ctx("agent"), {});
    expect(own.length).toBeGreaterThan(0);
    expect(own.length).toBeLessThan(all.length);
  });

  it("ne montre à l'agent que les visites qui lui sont affectées", async () => {
    const visits = await mockCrm.listVisits(ctx("agent"), {});
    expect(visits.every((v) => v.agentId === MEMBER_AGENT_A)).toBe(true);
  });

  it("isole les agences : Demo Foncier ne voit rien de Demo Habitat", async () => {
    expect(await mockCrm.listInquiries(ctx("manager", AGENCY_FONCIER), {})).toEqual([]);
    const props = await mockCatalog.listProperties(ctx("manager", AGENCY_FONCIER), {});
    expect(props.items.map((p) => p.title).sort()).toEqual([
      "Boutique en préparation",
      "Maison à Légbassito",
      "Terrain de 600 m² à Sagbado",
    ]);
  });

  it("n'envoie l'adresse exacte qu'à ceux qui y ont droit", async () => {
    const list = await mockCatalog.listProperties(ctx("manager"), {});
    const mine = list.items.find((p) => p.agentName === "Agent Démo")!;
    const others = list.items.find((p) => p.agentName !== "Agent Démo" && p.agentName !== null)!;
    expect((await mockCatalog.getProperty(ctx("manager"), mine.id))!.exactAddress).not.toBeNull();
    expect((await mockCatalog.getProperty(ctx("agent"), mine.id))!.exactAddress).not.toBeNull();
    expect((await mockCatalog.getProperty(ctx("agent"), others.id))!.exactAddress).toBeNull();
  });

  it("propose le bien périmé à reconfirmer au gestionnaire", async () => {
    const stale = await mockCatalog.listPropertiesToConfirm(ctx("manager"));
    expect(stale.map((p) => p.title)).toContain("Studio à Kégué");
    expect(stale.every((p) => p.isStale)).toBe(true);
  });

  it("anonymise le nom d'un contact supprimé", async () => {
    const contacts = await mockCrm.listContacts(ctx("manager"), {});
    expect(contacts.find((c) => c.anonymized)?.name).toBe("Contact anonymisé");
  });

  it("n'envoie à chacun que ses notifications", async () => {
    const mine = await mockNotifications.list(ctx("agent"));
    expect(mine).toHaveLength(1);
    expect(await mockNotifications.unreadCount(ctx("agent"))).toBe(1);
    expect((await mockNotifications.list(ctx("manager"))).length).toBe(3);
  });
});
