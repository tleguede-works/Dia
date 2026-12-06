import { describe, expect, it } from "vitest";
import { siteRoutes } from "./routes";
import { parseSearchQuery } from "./search-query";

const TYPE_ID = "00000000-0000-4000-8000-000000000301";

describe("parseSearchQuery", () => {
  it("lit les filtres d'une URL de recherche", () => {
    expect(
      parseSearchQuery({ transaction: "rent", type: TYPE_ID, price_max: "200000", page: "2" }),
    ).toEqual({ transaction: "rent", type: TYPE_ID, price_max: 200000, page: 2 });
  });

  it("ignore une valeur illisible au lieu d'échouer", () => {
    expect(
      parseSearchQuery({ transaction: "troc", type: "x", price_min: "abc", page: "0" }),
    ).toEqual({});
  });

  it("prend la première valeur d'un paramètre répété", () => {
    expect(parseSearchQuery({ transaction: ["sale", "rent"] })).toEqual({ transaction: "sale" });
  });

  it("refuse un tri inconnu", () => {
    expect(parseSearchQuery({ sort: "random" })).toEqual({});
  });
});

describe("siteRoutes.search", () => {
  it("écrit les filtres dans l'URL et omet la page 1", () => {
    expect(siteRoutes.search({ transaction: "sale", page: 1 })).toBe("/biens?transaction=sale");
    expect(siteRoutes.search({ transaction: "sale", page: 3 })).toBe(
      "/biens?transaction=sale&page=3",
    );
  });

  it("renvoie /biens sans filtre", () => {
    expect(siteRoutes.search()).toBe("/biens");
  });
});
