import { describe, expect, it, vi } from "vitest";
import { MEMBER_AGENT_A, MEMBER_MANAGER_A, USER_AGENT, USER_MANAGER } from "@/lib/demo/seed";
import { AGENCY_FONCIER, AGENCY_HABITAT } from "@/server/public/fixtures-catalog";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx } from "@/modules/platform";
import { mockCrm } from "./mock";

vi.mock("server-only", () => ({}));

const ctx = (role: RoleKey, agency = AGENCY_HABITAT): Ctx => ({
  agency: {
    id: agency,
    name: "Demo",
    slug: "demo",
    primaryColor: null,
    visitBookingMode: "on_request",
  },
  userId: role === "agent" ? USER_AGENT : USER_MANAGER,
  userName: "Démo",
  memberId: role === "agent" ? MEMBER_AGENT_A : MEMBER_MANAGER_A,
  role,
});

describe("mockCrm : demandes", () => {
  it("filtre les demandes par statut", async () => {
    const all = await mockCrm.listInquiries(ctx("manager"), {});
    const fresh = await mockCrm.listInquiries(ctx("manager"), { status: "new" });
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.length).toBeLessThan(all.length);
    expect(fresh.every((i) => i.status === "new")).toBe(true);
  });

  it("renvoie null pour une demande inconnue ou d'une autre agence", async () => {
    const all = await mockCrm.listInquiries(ctx("manager"), {});
    expect(
      await mockCrm.getInquiry(ctx("manager"), "00000000-0000-4000-8000-999999999999"),
    ).toBeNull();
    expect(await mockCrm.getInquiry(ctx("manager", AGENCY_FONCIER), all[0]!.id)).toBeNull();
    expect((await mockCrm.getInquiry(ctx("manager"), all[0]!.id))?.id).toBe(all[0]!.id);
  });
});

describe("mockCrm : visites", () => {
  it("sépare les visites à venir et passées, triées par date", async () => {
    const now = Date.now();
    const upcoming = await mockCrm.listVisits(ctx("manager"), { when: "upcoming" });
    const past = await mockCrm.listVisits(ctx("manager"), { when: "past" });
    expect(upcoming.length).toBeGreaterThan(0);
    expect(past.length).toBeGreaterThan(0);
    expect(upcoming.every((v) => Date.parse(v.startsAt) >= now)).toBe(true);
    expect(past.every((v) => Date.parse(v.startsAt) < now)).toBe(true);
    const all = await mockCrm.listVisits(ctx("manager"), {});
    expect(all.length).toBe(upcoming.length + past.length);
  });

  it("renvoie null pour une visite inconnue", async () => {
    expect(
      await mockCrm.getVisit(ctx("manager"), "00000000-0000-4000-8000-999999999999"),
    ).toBeNull();
  });
});

describe("mockCrm : contacts", () => {
  it("recherche par nom ou numéro et filtre par étape", async () => {
    const byName = await mockCrm.listContacts(ctx("manager"), { q: "Visiteur Démo Un" });
    expect(byName.map((c) => c.name)).toEqual(["Visiteur Démo Un"]);
    const byPhone = await mockCrm.listContacts(ctx("manager"), { q: "90000101" });
    expect(byPhone.map((c) => c.name)).toEqual(["Visiteur Démo Un"]);
    const lost = await mockCrm.listContacts(ctx("manager"), { stage: "lost" });
    expect(lost.every((c) => c.stage === "lost")).toBe(true);
    expect(lost.length).toBeGreaterThan(0);
  });

  it("retrouve un contact actif par son numéro pour le dédoublonnage", async () => {
    const found = await mockCrm.findContactByPhone(ctx("manager"), "+22890000101");
    expect(found?.name).toBe("Visiteur Démo Un");
    expect(await mockCrm.findContactByPhone(ctx("manager"), "+22899999999")).toBeNull();
    expect(await mockCrm.findContactByPhone(ctx("manager"), "+22890000105")).toBeNull();
  });

  it("détaille un contact avec ses demandes, visites et événements", async () => {
    const list = await mockCrm.listContacts(ctx("manager"), {});
    const contact = list.find((c) => c.name === "Visiteur Démo Trois")!;
    const detail = await mockCrm.getContact(ctx("manager"), contact.id);
    expect(detail?.inquiries.length).toBeGreaterThan(0);
    expect(detail?.visits.length).toBeGreaterThan(0);
    expect(detail?.events.length).toBeGreaterThan(0);
    expect(
      await mockCrm.getContact(ctx("manager"), "00000000-0000-4000-8000-999999999999"),
    ).toBeNull();
  });

  it("compte les demandes nouvelles et les visites à venir", async () => {
    const counts = await mockCrm.getCounts(ctx("manager"));
    expect(counts.newInquiries).toBeGreaterThan(0);
    expect(counts.upcomingVisits).toBeGreaterThan(0);
    expect(counts.toReassign).toBeGreaterThan(0);
  });
});
