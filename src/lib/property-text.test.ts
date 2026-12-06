import { describe, expect, it } from "vitest";
import { formatFcfa } from "./format/currency";
import { commissionLabel, featureLabel } from "./property-text";

describe("commissionLabel", () => {
  it("annonce l'absence de frais d'agence", () => {
    expect(commissionLabel("none", null)).toBe("Aucun frais d'agence");
  });

  it("écrit des mois de loyer, un pourcentage ou un montant en FCFA", () => {
    expect(commissionLabel("months", 1)).toBe("1 mois de loyer");
    expect(commissionLabel("months", 2)).toBe("2 mois de loyer");
    expect(commissionLabel("percent", 5)).toBe("5 % du prix");
    expect(commissionLabel("amount", 150000)).toBe(formatFcfa(150000));
  });

  it("n'invente pas de frais quand la valeur manque", () => {
    expect(commissionLabel("months", null)).toBe("Aucun frais d'agence");
  });
});

describe("featureLabel", () => {
  it("affiche le nom seul pour une caractéristique oui/non", () => {
    expect(
      featureLabel({ name: "Eau courante", value_type: "bool", unit: null, value: true }),
    ).toBe("Eau courante");
  });

  it("affiche la valeur et l'unité d'une caractéristique numérique", () => {
    expect(
      featureLabel({ name: "Surface habitable", value_type: "number", unit: "m²", value: 95 }),
    ).toBe("Surface habitable : 95 m²");
    expect(featureLabel({ name: "Chambres", value_type: "number", unit: null, value: 3 })).toBe(
      "Chambres : 3",
    );
  });
});
