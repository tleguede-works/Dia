import { describe, expect, it } from "vitest";
import { siteRoutes } from "./routes";

describe("siteRoutes", () => {
  it("construit les routes fixes", () => {
    expect(siteRoutes.home()).toBe("/");
    expect(siteRoutes.contact()).toBe("/contact");
  });

  it("construit les routes d'un bien à partir de sa référence et de son slug", () => {
    expect(siteRoutes.property("DHA-0002", "appartement-lumineux")).toBe(
      "/biens/DHA-0002/appartement-lumineux",
    );
    expect(siteRoutes.gallery("DHA-0002", "a")).toBe("/biens/DHA-0002/a/photos");
    expect(siteRoutes.question("DHA-0002", "a")).toBe("/biens/DHA-0002/a/question");
    expect(siteRoutes.visit("DHA-0002", "a")).toBe("/biens/DHA-0002/a/visite");
    expect(siteRoutes.questionSent("DHA-0002", "a")).toBe("/biens/DHA-0002/a/question/envoyee");
    expect(siteRoutes.visitSent("DHA-0002", "a")).toBe("/biens/DHA-0002/a/visite/envoyee");
  });

  it("construit les pages légales", () => {
    expect(siteRoutes.legal("legal_notice")).toBe("/mentions-legales");
    expect(siteRoutes.legal("privacy")).toBe("/confidentialite");
    expect(siteRoutes.legal("terms")).toBe("/conditions");
  });

  it("ne met pas de requête quand les filtres sont vides", () => {
    expect(siteRoutes.search()).toBe("/biens");
    expect(siteRoutes.search({ page: 1 })).toBe("/biens");
  });

  it("garde les filtres et la page dans l'URL", () => {
    expect(
      siteRoutes.search({ transaction: "rent", type: "villa", price_max: 150000, page: 2 }),
    ).toBe("/biens?transaction=rent&type=villa&price_max=150000&page=2");
  });

  it("ignore la page 1, implicite", () => {
    expect(siteRoutes.search({ neighborhood: "tokoin", page: 1 })).toBe(
      "/biens?neighborhood=tokoin",
    );
  });
});
