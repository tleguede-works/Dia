import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "@/modules/platform";

const mocks = vi.hoisted(() => ({
  platformData: { getSession: vi.fn(), getContext: vi.fn() },
  crmData: { findContactByPhone: vi.fn(), getContact: vi.fn() },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/modules/platform", () => ({ platformData: mocks.platformData }));
vi.mock("./data", () => ({ crmData: mocks.crmData }));

const { anonymizeContactAction, saveContactAction, updateContactStageAction } =
  await import("./contact-actions");

const text = fr.bo.contacts;

const session: Session = {
  user: { id: "user-1", name: "Gestionnaire Démo", email: "gestionnaire@demo-dia.test" },
  memberships: [],
};

const context = (role: RoleKey): Ctx => ({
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
});

const form = { name: "Visiteur Démo", phone: "90 00 00 00", email: "" };
const contact = (overrides: Record<string, unknown> = {}) => ({
  id: "contact-1",
  anonymized: false,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.crmData.findContactByPhone.mockResolvedValue(null);
  mocks.crmData.getContact.mockResolvedValue(contact());
});

describe("saveContactAction", () => {
  it("refuse un rôle sans contact.create", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    expect(await saveContactAction("demo", form)).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("signale un numéro déjà connu avec sa fiche", async () => {
    mocks.crmData.findContactByPhone.mockResolvedValue({ id: "existing-1" });
    expect(await saveContactAction("demo", form)).toEqual({
      ok: true,
      data: { duplicateOf: "existing-1" },
    });
  });

  it("accepte un contact valide", async () => {
    expect(await saveContactAction("demo", form)).toEqual({ ok: true, data: { saved: true } });
  });

  it("rattache une erreur de numéro au champ", async () => {
    expect(await saveContactAction("demo", { ...form, phone: "90 00" })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { phone: text.form.errors.phone } },
    });
  });

  it("refuse de modifier un contact anonymisé", async () => {
    mocks.crmData.getContact.mockResolvedValue(contact({ anonymized: true }));
    expect(await saveContactAction("demo", form, { id: "contact-1" })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("renvoie notFound pour un contact inconnu", async () => {
    mocks.crmData.getContact.mockResolvedValue(null);
    expect(await saveContactAction("demo", form, { id: "x" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });
});

describe("updateContactStageAction", () => {
  it("refuse un rôle sans contact.update", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    expect(await updateContactStageAction("demo", "contact-1", { stage: "won" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("exige une étape ou une note", async () => {
    expect(await updateContactStageAction("demo", "contact-1", { note: "" })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { stage: text.stage.errors.selection } },
    });
  });

  it("met à jour un contact actif", async () => {
    expect(await updateContactStageAction("demo", "contact-1", { stage: "won" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("anonymizeContactAction", () => {
  it("refuse un rôle sans contact.delete", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await anonymizeContactAction("demo", "contact-1", { confirm: true })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("exige la confirmation", async () => {
    expect(await anonymizeContactAction("demo", "contact-1", { confirm: false })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { confirm: text.anonymize.errors.confirm } },
    });
  });

  it("refuse un contact déjà anonymisé", async () => {
    mocks.crmData.getContact.mockResolvedValue(contact({ anonymized: true }));
    expect(await anonymizeContactAction("demo", "contact-1", { confirm: true })).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("anonymise un contact actif", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("manager"));
    expect(await anonymizeContactAction("demo", "contact-1", { confirm: true })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});
