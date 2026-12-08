import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "@/modules/platform";

const mocks = vi.hoisted(() => ({
  platformData: {
    getSession: vi.fn(),
    getContext: vi.fn(),
    listAssignableAgents: vi.fn(),
  },
  crmData: {
    getInquiry: vi.fn(),
    getVisit: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Map() }));
vi.mock("@/server/public", () => ({
  getAgencyByHost: vi.fn(),
  getProperty: vi.fn(),
  publicApi: {},
}));
vi.mock("@/server/turnstile", () => ({ verifyTurnstile: vi.fn() }));
vi.mock("@/server/ip-hash", () => ({ clientIp: vi.fn(), hashIp: vi.fn() }));
vi.mock("@/modules/platform", () => ({ platformData: mocks.platformData }));
vi.mock("./data", () => ({ crmData: mocks.crmData }));

const { cancelVisitAction, processInquiryAction, scheduleVisitAction, setVisitOutcomeAction } =
  await import("./actions");

const session: Session = {
  user: { id: "user-1", name: "Gestionnaire Démo", email: "gestionnaire@demo-dia.test" },
  memberships: [],
};

const context = (role: RoleKey, overrides: Partial<Ctx> = {}): Ctx => ({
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

const inquiry = (overrides: Record<string, unknown> = {}) => ({
  id: "inquiry-1",
  status: "new",
  ...overrides,
});

const visit = (overrides: Record<string, unknown> = {}) => ({
  id: "visit-1",
  status: "assigned",
  startsAt: new Date(Date.now() - 60_000).toISOString(),
  agentId: "member-1",
  ...overrides,
});

const scheduleInput = { date: "2099-01-01", time: "10:00", agentId: "agent-1", note: "" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("secretary"));
  mocks.platformData.listAssignableAgents.mockResolvedValue([{ id: "agent-1", role: "agent" }]);
  mocks.crmData.getInquiry.mockResolvedValue(inquiry());
  mocks.crmData.getVisit.mockResolvedValue(visit());
});

describe("processInquiryAction", () => {
  it("refuse sans session", async () => {
    mocks.platformData.getSession.mockResolvedValue(null);
    expect(await processInquiryAction("demo", "inquiry-1", { action: "qualify" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("qualifie une demande nouvelle", async () => {
    expect(await processInquiryAction("demo", "inquiry-1", { action: "qualify" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("exige un motif pour refuser", async () => {
    expect(await processInquiryAction("demo", "inquiry-1", { action: "refuse" })).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { reason: fr.bo.inquiries.process.errors.reason },
      },
    });
  });

  it("refuse une demande déjà terminée", async () => {
    mocks.crmData.getInquiry.mockResolvedValue(inquiry({ status: "closed" }));
    expect(await processInquiryAction("demo", "inquiry-1", { action: "close" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("ne requalifie pas une demande déjà qualifiée", async () => {
    mocks.crmData.getInquiry.mockResolvedValue(inquiry({ status: "qualified" }));
    expect(await processInquiryAction("demo", "inquiry-1", { action: "qualify" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("renvoie notFound pour une demande inconnue", async () => {
    mocks.crmData.getInquiry.mockResolvedValue(null);
    expect(await processInquiryAction("demo", "x", { action: "close" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });
});

describe("scheduleVisitAction", () => {
  it("refuse un rôle sans visit.create", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    expect(await scheduleVisitAction("demo", scheduleInput, { inquiryId: "inquiry-1" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("programme une visite avec un agent assignable", async () => {
    expect(await scheduleVisitAction("demo", scheduleInput, { inquiryId: "inquiry-1" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("refuse un agent inconnu", async () => {
    mocks.platformData.listAssignableAgents.mockResolvedValue([]);
    expect(await scheduleVisitAction("demo", scheduleInput, {})).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { agentId: fr.bo.visits.schedule.errors.agent },
      },
    });
  });

  it("refuse de convertir une demande terminée", async () => {
    mocks.crmData.getInquiry.mockResolvedValue(inquiry({ status: "converted" }));
    expect(await scheduleVisitAction("demo", scheduleInput, { inquiryId: "inquiry-1" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("refuse de modifier une visite annulée", async () => {
    mocks.crmData.getVisit.mockResolvedValue(visit({ status: "cancelled" }));
    expect(await scheduleVisitAction("demo", scheduleInput, { visitId: "visit-1" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("renvoie notFound pour une visite inconnue", async () => {
    mocks.crmData.getVisit.mockResolvedValue(null);
    expect(await scheduleVisitAction("demo", scheduleInput, { visitId: "x" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });
});

describe("cancelVisitAction", () => {
  it("refuse un rôle sans visit.cancel", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    expect(await cancelVisitAction("demo", "visit-1", { reason: "agency" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("exige un motif", async () => {
    expect(await cancelVisitAction("demo", "visit-1", {})).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { reason: fr.bo.visits.cancel.errors.reason },
      },
    });
  });

  it("refuse d'annuler une visite déjà annulée", async () => {
    mocks.crmData.getVisit.mockResolvedValue(visit({ status: "cancelled" }));
    expect(await cancelVisitAction("demo", "visit-1", { reason: "agency" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("annule une visite affectée", async () => {
    expect(await cancelVisitAction("demo", "visit-1", { reason: "agency" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("setVisitOutcomeAction", () => {
  it("refuse un rôle sans visit.update_status", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    mocks.crmData.getVisit.mockResolvedValue(visit({ agentId: "autre" }));
    expect(await setVisitOutcomeAction("demo", "visit-1", { outcome: "done" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("refuse avant l'heure de la visite", async () => {
    mocks.crmData.getVisit.mockResolvedValue(
      visit({ startsAt: new Date(Date.now() + 3_600_000).toISOString() }),
    );
    expect(await setVisitOutcomeAction("demo", "visit-1", { outcome: "done" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("enregistre le résultat après l'heure", async () => {
    expect(await setVisitOutcomeAction("demo", "visit-1", { outcome: "no_show" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("refuse une visite déjà terminée", async () => {
    mocks.crmData.getVisit.mockResolvedValue(visit({ status: "done" }));
    expect(await setVisitOutcomeAction("demo", "visit-1", { outcome: "done" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });
});
