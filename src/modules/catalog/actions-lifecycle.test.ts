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

const { archivePropertyAction, featurePropertyAction } = await import("./actions");

const text = fr.bo.properties;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.platformData.getSettings.mockResolvedValue(settings);
  mocks.catalogData.getProperty.mockResolvedValue(property());
  mocks.catalogData.getCounts.mockResolvedValue({
    total: 3,
    byStatus: {},
    toConfirm: 0,
    featured: 0,
    maxFeatured: 6,
  });
});

describe("archivePropertyAction", () => {
  it("refuse un rôle sans property.archive", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await archivePropertyAction("demo", "property-1", { reason: "sold" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("exige un motif", async () => {
    expect(await archivePropertyAction("demo", "property-1", {})).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { reason: text.archive.errors.reason },
      },
    });
  });

  it("renvoie notFound pour un bien inconnu", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(null);
    expect(await archivePropertyAction("demo", "x", { reason: "sold" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("archive avec un motif valide", async () => {
    expect(await archivePropertyAction("demo", "property-1", { reason: "sold" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("featurePropertyAction", () => {
  it("refuse un rôle sans property.feature", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await featurePropertyAction("demo", "property-1", { until: "2099-01-01" })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("refuse une date mal formée", async () => {
    const result = await featurePropertyAction("demo", "property-1", { until: "01/01/2099" });
    expect(result).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: { until: text.feature.errors.until },
      },
    });
  });

  it("renvoie notFound pour un bien inconnu", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(null);
    expect(await featurePropertyAction("demo", "x", { until: "2099-01-01" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("refuse une date passée", async () => {
    const result = await featurePropertyAction("demo", "property-1", { until: "2000-01-01" });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { until: text.feature.errors.until } },
    });
  });

  it("refuse un nouveau bien quand le plafond est atteint", async () => {
    mocks.catalogData.getCounts.mockResolvedValue({
      total: 6,
      byStatus: {},
      toConfirm: 0,
      featured: 6,
      maxFeatured: 6,
    });
    const result = await featurePropertyAction("demo", "property-1", { until: "2099-01-01" });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { until: text.feature.limit(6) } },
    });
  });

  it("met en avant un bien sous le plafond", async () => {
    expect(await featurePropertyAction("demo", "property-1", { until: "2099-01-01" })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});
