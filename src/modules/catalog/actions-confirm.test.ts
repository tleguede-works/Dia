import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import { context, property, session, settings } from "./actions-fixtures";

const mocks = vi.hoisted(() => ({
  platformData: {
    getSession: vi.fn(),
    getContext: vi.fn(),
    getSettings: vi.fn(),
  },
  catalogData: {
    getProperty: vi.fn(),
    getCounts: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/modules/platform", () => ({ platformData: mocks.platformData }));
vi.mock("./data", () => ({ catalogData: mocks.catalogData }));

const { confirmPropertyAction } = await import("./actions");

const text = fr.bo.properties;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.platformData.getSettings.mockResolvedValue(settings);
  mocks.catalogData.getProperty.mockResolvedValue(property());
});

describe("confirmPropertyAction", () => {
  it("refuse l'agent qui ne porte pas le bien (portée own)", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent", { memberId: "autre" }));
    expect(await confirmPropertyAction("demo", "property-1", { note: "" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("renvoie notFound pour un bien inconnu", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(null);
    expect(await confirmPropertyAction("demo", "x", {})).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("renvoie notFound pour un bien ni publié ni réservé", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(property({ status: "draft" }));
    expect(await confirmPropertyAction("demo", "property-1", {})).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("refuse une note trop longue", async () => {
    const result = await confirmPropertyAction("demo", "property-1", { note: "a".repeat(501) });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { note: text.form.errors.accessNotes } },
    });
  });

  it("confirme un bien publié", async () => {
    expect(await confirmPropertyAction("demo", "property-1", { note: "" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});
