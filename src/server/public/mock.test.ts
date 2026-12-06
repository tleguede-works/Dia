import { describe, expect, it } from "vitest";
import { todayIn } from "@/lib/format/dates";
import { AGENCY_FONCIER, AGENCY_HABITAT } from "@/server/public/fixtures-catalog";
import { mockSource } from "./mock";
import {
  agencySchema,
  facetsSchema,
  homeSectionsSchema,
  propertyDetailSchema,
  searchResultSchema,
} from "./schemas";

const HABITAT = AGENCY_HABITAT;
const search = (
  agency = HABITAT,
  filters = {},
  sort: "recommended" | "newest" | "price_asc" | "price_desc" = "recommended",
) => mockSource.searchProperties(agency, filters, sort, 1);

describe("mockSource : forme des réponses", () => {
  it("renvoie des objets conformes aux schémas de public_api", async () => {
    const agency = await mockSource.getAgencyByHost("demo-habitat.localhost");
    expect(agencySchema.parse(agency).visit_booking_mode).toBe("on_request");
    expect(searchResultSchema.parse(await search()).total).toBeGreaterThan(0);
    expect(
      homeSectionsSchema.parse(await mockSource.getHomeSections(HABITAT)).featured,
    ).toHaveLength(1);
    expect(
      facetsSchema.parse(await mockSource.getSearchFacets(HABITAT)).neighborhoods.length,
    ).toBeGreaterThan(0);
    const detail = propertyDetailSchema.parse(await mockSource.getProperty(HABITAT, "dha-0002"));
    expect(detail.photos).toHaveLength(detail.photo_count);
  });

  it("ne trouve pas un hôte inconnu", async () => {
    expect(await mockSource.getAgencyByHost("inconnu.localhost")).toBeNull();
  });
});

describe("mockSource : visibilité et tri (F.1, H.3, H.7)", () => {
  it("n'expose ni brouillon, ni loué, ni vendu, ni archivé, ni bien masqué (J+45)", async () => {
    const titles = (await search()).items.map((p) => p.title);
    expect(titles).toContain("Appartement réservé à Adidogomé");
    for (const hidden of [
      "Villa en cours de rédaction",
      "Maison louée à Totsi",
      "Villa vendue à Agoè",
      "Bureau archivé à Tokoin",
      "Villa d'angle à Adidogomé",
    ]) {
      expect(titles).not.toContain(hidden);
    }
  });

  it("classe le mis en avant d'abord et le périmé (J+30) en dernier", async () => {
    const items = (await search()).items;
    expect(items[0]!.title).toBe("Appartement lumineux à Tokoin");
    expect(items.at(-1)!.title).toBe("Studio à Kégué");
    expect(items.at(-1)!.is_stale).toBe(true);
  });

  it("trie par loyer mensuel équivalent : un loyer annuel est ramené au mois", async () => {
    const rents = (await search(HABITAT, { transaction: "rent" }, "price_asc")).items;
    expect(rents.map((p) => p.price_monthly_equiv)).toEqual(
      [...rents.map((p) => p.price_monthly_equiv)].sort((a, b) => a! - b!),
    );
    expect(rents.find((p) => p.period === "year")!.price_monthly_equiv).toBe(150000);
  });

  it("filtre par transaction et par fourchette de prix", async () => {
    const sales = await search(HABITAT, { transaction: "sale", price_max: 10000000 });
    expect(sales.items.map((p) => p.title)).toEqual(["Terrain viabilisé à Baguida"]);
  });

  it("isole les agences", async () => {
    const titles = (await search(AGENCY_FONCIER)).items.map((p) => p.title);
    expect(titles).toEqual(["Terrain de 600 m² à Sagbado", "Maison à Légbassito"]);
    expect(await mockSource.getProperty(AGENCY_FONCIER, "DHA-0002")).toBeNull();
  });

  it("n'inclut aucune adresse exacte dans une fiche (TRA-03)", async () => {
    const detail = JSON.stringify(await mockSource.getProperty(HABITAT, "DHA-0002"));
    expect(detail).not.toMatch(/Rue des Tests|Portail bleu/);
  });
});

describe("mockSource : biens similaires (H.8)", () => {
  it("propose au plus 4 biens de même transaction, jamais le bien lui-même", async () => {
    const base = (await mockSource.getProperty(HABITAT, "DHA-0002"))!;
    const similar = await mockSource.getSimilarProperties(HABITAT, base.id);
    expect(similar.length).toBeLessThanOrEqual(4);
    expect(similar.every((p) => p.transaction === "rent" && p.id !== base.id)).toBe(true);
  });
});

describe("mockSource : submitInquiry (E.9, H.10)", () => {
  const base = {
    agencyId: HABITAT,
    kind: "information" as const,
    name: "Visiteur Démo",
    phone: "+22890000999",
    email: null,
    message: null,
    preferredDate: null,
    preferredPeriod: null,
    ipHash: "a".repeat(64),
  };
  const property = async (ref: string) => (await mockSource.getProperty(HABITAT, ref))!.id;

  it("accepte une demande d'information et annonce le délai de réponse", async () => {
    const result = await mockSource.submitInquiry({
      ...base,
      propertyId: await property("DHA-0003"),
      phone: "+22890000901",
    });
    expect(result).toMatchObject({ ok: true, data: { response_delay_hours: 24 } });
  });

  it("refuse une demande de visite avec une date passée", async () => {
    const result = await mockSource.submitInquiry({
      ...base,
      kind: "visit_request",
      propertyId: await property("DHA-0002"),
      preferredDate: "2020-01-01",
      preferredPeriod: "any",
      phone: "+22890000902",
    });
    expect(result).toEqual({
      ok: false,
      error: { kind: "validation", fields: { preferredDate: "invalid" } },
    });
  });

  it("refuse une demande de visite sur un bien réservé", async () => {
    const result = await mockSource.submitInquiry({
      ...base,
      kind: "visit_request",
      propertyId: await property("DHA-0009"),
      preferredDate: todayIn(),
      preferredPeriod: "any",
      phone: "+22890000903",
    });
    expect(result).toMatchObject({ ok: false, error: { kind: "conflict" } });
  });

  it("refuse la visite quand l'agence n'offre que le contact (VIS-10)", async () => {
    const id = (await mockSource.getProperty(AGENCY_FONCIER, "DFO-0001"))!.id;
    const result = await mockSource.submitInquiry({
      ...base,
      agencyId: AGENCY_FONCIER,
      kind: "visit_request",
      propertyId: id,
      preferredDate: todayIn(),
      preferredPeriod: "any",
      phone: "+22890000904",
    });
    expect(result).toMatchObject({ ok: false, error: { kind: "conflict" } });
  });

  it("refuse la 6e demande d'un même numéro dans l'heure", async () => {
    const propertyId = await property("DHA-0003");
    const results = [];
    for (let i = 0; i < 6; i++) {
      results.push(
        await mockSource.submitInquiry({
          ...base,
          propertyId,
          phone: "+22890000905",
          ipHash: `${i}`.repeat(32),
        }),
      );
    }
    expect(results.slice(0, 5).every((r) => r.ok)).toBe(true);
    expect(results[5]).toEqual({ ok: false, error: { kind: "rateLimited" } });
  });

  it("refuse un bien qui n'est pas visible", async () => {
    const result = await mockSource.submitInquiry({
      ...base,
      propertyId: "00000000-0000-4000-8000-000000000108",
      phone: "+22890000906",
    });
    expect(result).toEqual({ ok: false, error: { kind: "notFound" } });
  });
});
