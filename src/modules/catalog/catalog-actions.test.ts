import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RoleKey } from "@/lib/permissions";
import type { Ctx, Session } from "@/modules/platform";

const mocks = vi.hoisted(() => ({
  platformData: { getSession: vi.fn(), getContext: vi.fn() },
  catalogData: { listTypes: vi.fn(), listFeatures: vi.fn(), listNeighborhoods: vi.fn() },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/modules/platform", () => ({ platformData: mocks.platformData }));
vi.mock("./data", () => ({ catalogData: mocks.catalogData }));

const { deleteNeighborhoodAction, saveFeatureAction, saveNeighborhoodAction, saveTypeAction } =
  await import("./catalog-actions");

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

const type = (overrides: Record<string, unknown> = {}) => ({
  id: "type-1",
  name: "Villa",
  icon: "home",
  isActive: true,
  position: 1,
  propertyCount: 0,
  ...overrides,
});
const typeInput = { name: "Entrepôt", icon: "building", isActive: true };

const feature = (overrides: Record<string, unknown> = {}) => ({
  id: "feature-1",
  name: "Climatisation",
  icon: "check",
  valueType: "bool",
  unit: null,
  category: "interior",
  isFilterable: true,
  isActive: true,
  ...overrides,
});
const featureInput = {
  name: "Parking",
  icon: "check",
  valueType: "bool",
  unit: "",
  category: "exterior",
  isFilterable: true,
  isActive: true,
};

const neighborhood = (overrides: Record<string, unknown> = {}) => ({
  id: "nb-1",
  name: "Adidogomé",
  isActive: true,
  propertyCount: 0,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.platformData.getSession.mockResolvedValue(session);
  mocks.platformData.getContext.mockResolvedValue(context("manager"));
  mocks.catalogData.listTypes.mockResolvedValue([type()]);
  mocks.catalogData.listFeatures.mockResolvedValue([feature()]);
  mocks.catalogData.listNeighborhoods.mockResolvedValue([neighborhood()]);
});

describe("saveTypeAction", () => {
  it("refuse un rôle sans catalog.manage", async () => {
    mocks.platformData.getContext.mockResolvedValue(context("secretary"));
    expect(await saveTypeAction("demo", typeInput)).toEqual({
      ok: false,
      error: { kind: "forbidden" },
    });
  });

  it("refuse un nom déjà utilisé", async () => {
    expect(await saveTypeAction("demo", { ...typeInput, name: "villa" })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { name: "Un type porte déjà ce nom." } },
    });
  });

  it("accepte un nouveau type", async () => {
    expect(await saveTypeAction("demo", typeInput)).toEqual({ ok: true, data: { saved: true } });
  });

  it("renvoie notFound pour un type inconnu", async () => {
    expect(await saveTypeAction("demo", typeInput, { id: "x" })).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });
});

describe("saveFeatureAction", () => {
  it("refuse un nom déjà utilisé", async () => {
    expect(await saveFeatureAction("demo", { ...featureInput, name: "Climatisation" })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { name: "Une caractéristique porte déjà ce nom." } },
    });
  });

  it("accepte une nouvelle caractéristique", async () => {
    expect(await saveFeatureAction("demo", featureInput)).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("rattache une erreur d'unité au champ", async () => {
    expect(await saveFeatureAction("demo", { ...featureInput, unit: "a".repeat(21) })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { unit: expect.any(String) } },
    });
  });
});

describe("saveNeighborhoodAction", () => {
  it("refuse un nom déjà utilisé", async () => {
    expect(await saveNeighborhoodAction("demo", { name: "Adidogomé", isActive: true })).toEqual({
      ok: false,
      error: { kind: "validation", fields: { name: "Un quartier porte déjà ce nom." } },
    });
  });

  it("accepte un nouveau quartier", async () => {
    expect(await saveNeighborhoodAction("demo", { name: "Avépozo", isActive: true })).toEqual({
      ok: true,
      data: { saved: true },
    });
  });
});

describe("deleteNeighborhoodAction", () => {
  it("refuse un quartier utilisé par des biens", async () => {
    mocks.catalogData.listNeighborhoods.mockResolvedValue([neighborhood({ propertyCount: 2 })]);
    expect(await deleteNeighborhoodAction("demo", "nb-1")).toEqual({
      ok: false,
      error: { kind: "conflict" },
    });
  });

  it("supprime un quartier inutilisé", async () => {
    expect(await deleteNeighborhoodAction("demo", "nb-1")).toEqual({
      ok: true,
      data: { saved: true },
    });
  });

  it("renvoie notFound pour un quartier inconnu", async () => {
    expect(await deleteNeighborhoodAction("demo", "x")).toEqual({
      ok: false,
      error: { kind: "notFound" },
    });
  });
});
