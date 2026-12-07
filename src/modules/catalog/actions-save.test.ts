import { beforeEach, describe, expect, it, vi } from "vitest";
import { fr } from "@/i18n/fr";
import { context, form, property, session, settings } from "./actions-fixtures";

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

const { publishPropertyAction, savePropertyAction } = await import("./actions");

const text = fr.bo.properties;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.platformData.getSettings.mockResolvedValue(settings);
  mocks.catalogData.getProperty.mockResolvedValue(property());
});

describe("savePropertyAction", () => {
  it("refuse sans session (E-02)", async () => {
    mocks.platformData.getSession.mockResolvedValue(null);
    expect(await savePropertyAction("demo", form(), { publish: false })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("refuse un rôle sans property.create", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("agent"));
    expect(await savePropertyAction("demo", form(), { publish: false })).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("rattache une erreur de validation au bon champ", async () => {
    const result = await savePropertyAction("demo", form({ title: "A" }), { publish: false });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { title: text.form.errors.title } },
    });
  });

  it("enregistre un brouillon valide", async () => {
    expect(await savePropertyAction("demo", form(), { publish: false })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("refuse de publier sans prix", async () => {
    const result = await savePropertyAction("demo", form({ price: "" }), { publish: true });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { price: text.detail.missingPrice } },
    });
  });

  it("refuse de publier sous le minimum de photos", async () => {
    const result = await savePropertyAction("demo", form({ photoCount: 1 }), { publish: true });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { photoCount: text.detail.missingPhotos(3) } },
    });
  });

  it("publie quand les conditions de F.1 sont réunies", async () => {
    expect(await savePropertyAction("demo", form(), { publish: true })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("publishPropertyAction", () => {
  it("renvoie notFound pour un bien inconnu", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(null);
    expect(await publishPropertyAction("demo", "x")).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });

  it("liste les conditions manquantes", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(
      property({ price: null, photoCount: 1, typeName: "", neighborhoodName: "" }),
    );
    const result = await publishPropertyAction("demo", "property-1");
    expect(result).toEqual({
      ok: false,
      error: {
        kind: "validation",
        fields: {
          price: text.detail.missingPrice,
          photoCount: text.detail.missingPhotos(3),
          typeId: text.detail.missingType,
          neighborhoodId: text.detail.missingNeighborhood,
        },
      },
    });
  });

  it("publie un brouillon complet", async () => {
    mocks.catalogData.getProperty.mockResolvedValue(property({ status: "draft" }));
    expect(await publishPropertyAction("demo", "property-1")).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});
