import { describe, expect, it } from "vitest";
import { getSeed, MEMBER_AGENT_A, MEMBER_MANAGER_A, USER_MANAGER } from "@/lib/demo/seed";
import { propertyId } from "@/lib/demo/ids";
import { AGENCY_HABITAT, AGENCY_FONCIER } from "@/server/public/fixtures-catalog";
import { PROPERTIES } from "@/server/public/fixtures-properties";
import type { Ctx } from "@/modules/platform";
import type { RoleKey } from "@/lib/permissions";
import { mockCatalog } from "./mock";

const seed = getSeed();
const habitat = seed.agencies.find((a) => a.id === AGENCY_HABITAT)!;
const habitatSettings = seed.settings.find((s) => s.agency_id === habitat.id)!;

const ctx = (role: RoleKey = "manager", overrides: Partial<Ctx> = {}): Ctx => ({
  agency: {
    id: habitat.id,
    name: habitat.name,
    slug: habitat.slug,
    primaryColor: habitat.primary_color,
    visitBookingMode: habitatSettings.visit_booking_mode,
  },
  userId: USER_MANAGER,
  userName: "Gestionnaire Démo",
  memberId: MEMBER_MANAGER_A,
  role,
  ...overrides,
});

const idOf = (n: number) => propertyId(PROPERTIES.find((p) => p.n === n)!);

describe("listProperties", () => {
  it("filtre par statut et renvoie la première page", async () => {
    const result = await mockCatalog.listProperties(ctx(), { status: "published" });
    expect(result.items.every((item) => item.status === "published")).toBe(true);
    expect(result.items.length).toBeLessThanOrEqual(result.pageSize);
    expect(result.total).toBe(7);
  });

  it("cherche par référence ou par titre", async () => {
    const byReference = await mockCatalog.listProperties(ctx(), { q: "DHA-0002" });
    expect(byReference.items.map((item) => item.id)).toContain(idOf(2));
    const byTitle = await mockCatalog.listProperties(ctx(), { q: "studio" });
    expect(byTitle.items.map((item) => item.id)).toContain(idOf(7));
  });

  it("ne renvoie que les biens de l'agence du contexte", async () => {
    const result = await mockCatalog.listProperties(ctx(), {});
    const ids = new Set(seed.properties.map((p) => p.id));
    expect(ids.size).toBe(15);
    expect(result.total).toBe(12);
    const other = await mockCatalog.listProperties(
      ctx("manager", {
        agency: { ...ctx().agency, id: AGENCY_FONCIER },
      }),
      {},
    );
    expect(other.total).toBe(3);
  });
});

describe("getProperty", () => {
  it("renvoie null pour un bien inconnu", async () => {
    expect(await mockCatalog.getProperty(ctx(), "inconnu")).toBeNull();
  });

  it("donne l'adresse exacte à un rôle qui y a droit", async () => {
    const detail = await mockCatalog.getProperty(ctx(), idOf(2));
    expect(detail?.exactAddress?.address).toContain("adresse fictive");
  });

  it("masque l'adresse exacte d'un bien dont l'agent n'est pas responsable", async () => {
    const detail = await mockCatalog.getProperty(
      ctx("agent", { memberId: MEMBER_AGENT_A }),
      idOf(3),
    );
    expect(detail?.exactAddress).toBeNull();
  });

  it("donne l'adresse exacte de son propre bien à l'agent", async () => {
    const detail = await mockCatalog.getProperty(
      ctx("agent", { memberId: MEMBER_AGENT_A }),
      idOf(2),
    );
    expect(detail?.exactAddress).not.toBeNull();
  });

  it("complète la fiche avec les champs de l'assistant", async () => {
    const detail = await mockCatalog.getProperty(ctx(), idOf(2));
    expect(detail?.photoCount).toBe(4);
    expect(detail?.typeId).not.toBe("");
    expect(detail?.neighborhoodId).not.toBe("");
    expect(detail?.stats).toEqual({ views: 0, inquiries: 0, whatsappClicks: 0 });
  });

  it("expose les photos réelles du bien et leur couverture", async () => {
    const detail = await mockCatalog.getProperty(ctx(), idOf(2));
    expect(detail?.photo).toBe("/demo/appartement-1-list.webp");
    expect(detail?.photos).toHaveLength(4);
    expect(detail?.photos[0]).toEqual({
      src: "/demo/appartement-1-detail.webp",
      alt: "Appartement à Tokoin, photo 1",
    });

    const list = await mockCatalog.listProperties(ctx(), { q: "DHA-0002" });
    expect(list.items[0]?.photo).toBe("/demo/appartement-1-list.webp");
  });
});

describe("listPropertiesToConfirm", () => {
  it("liste les biens périmés de toute l'agence pour le gestionnaire", async () => {
    const items = await mockCatalog.listPropertiesToConfirm(ctx());
    expect(items.map((item) => item.id).sort()).toEqual([idOf(7), idOf(8)].sort());
  });

  it("restreint l'agent à ses propres biens", async () => {
    const items = await mockCatalog.listPropertiesToConfirm(
      ctx("agent", { memberId: MEMBER_AGENT_A }),
    );
    expect(items.map((item) => item.id)).toEqual([idOf(7)]);
  });
});

describe("getCounts", () => {
  it("compte les biens par statut de l'agence", async () => {
    const counts = await mockCatalog.getCounts(ctx());
    expect(counts.total).toBe(12);
    expect(counts.byStatus.published).toBe(7);
    expect(counts.byStatus.archived).toBe(1);
    expect(counts.toConfirm).toBe(2);
    expect(counts.maxFeatured).toBe(6);
  });
});

describe("getPropertyPhotos", () => {
  it("renvoie la vignette des biens demandés de l'agence", async () => {
    const photos = await mockCatalog.getPropertyPhotos(ctx(), [idOf(2)]);
    expect(photos[idOf(2)]).toBe("/demo/appartement-1-list.webp");
  });

  it("ignore les biens d'une autre agence", async () => {
    const other = ctx("manager", { agency: { ...ctx().agency, id: AGENCY_FONCIER } });
    const photos = await mockCatalog.getPropertyPhotos(other, [idOf(2)]);
    expect(photos).toEqual({});
  });
});

describe("catalogue", () => {
  it("liste les types actifs de l'agence avec leur nombre de biens", async () => {
    const types = await mockCatalog.listTypes(ctx());
    expect(types.length).toBeGreaterThan(0);
    expect(types.every((type) => type.isActive)).toBe(true);
    expect(types.reduce((sum, type) => sum + type.propertyCount, 0)).toBe(12);
  });

  it("liste les caractéristiques et les quartiers de l'agence", async () => {
    const [features, neighborhoods] = await Promise.all([
      mockCatalog.listFeatures(ctx()),
      mockCatalog.listNeighborhoods(ctx()),
    ]);
    expect(features.length).toBeGreaterThan(0);
    expect(neighborhoods.length).toBeGreaterThan(0);
    expect(neighborhoods.every((n) => n.isActive)).toBe(true);
  });

  it("signale un quartier désactivé dans l'agence où il l'est", async () => {
    const foncier = await mockCatalog.listNeighborhoods(
      ctx("manager", { agency: { ...ctx().agency, id: AGENCY_FONCIER } }),
    );
    expect(foncier.some((n) => !n.isActive)).toBe(true);
  });
});

describe("cas limites de lecture", () => {
  it("pagine et garde les biens d'une autre agence hors de portée", async () => {
    const page1 = await mockCatalog.listProperties(ctx(), { page: 1 });
    const page2 = await mockCatalog.listProperties(ctx(), { page: 2 });
    expect(page1.items.length).toBe(Math.min(page1.total, 20));
    expect(page2.items.length).toBe(Math.max(page1.total - 20, 0));
    const foncier = await mockCatalog.getProperty(
      ctx("manager", { agency: { ...ctx().agency, id: AGENCY_FONCIER } }),
      idOf(2),
    );
    expect(foncier).toBeNull();
  });

  it("filtre les brouillons et complète la fiche du bien demandé", async () => {
    const drafts = await mockCatalog.listProperties(ctx(), { status: "draft" });
    expect(drafts.items.length).toBeGreaterThan(0);
    expect(drafts.items.every((item) => item.status === "draft")).toBe(true);
    const detail = await mockCatalog.getProperty(ctx(), idOf(2));
    expect(detail?.description).toBeTruthy();
    expect(detail?.neighborhoodId).toBeTruthy();
  });
});
