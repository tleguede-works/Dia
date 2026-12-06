import { describe, expect, it } from "vitest";
import { formatFcfa, formatPrice } from "./currency";

describe("formatFcfa", () => {
  it("formate 150000 en « 150 000 FCFA » avec espace fine et espace insécable", () => {
    expect(formatFcfa(150000)).toBe("150 000 FCFA");
  });
  it("n'affiche aucune décimale et arrondit à l'entier", () => {
    expect(formatFcfa(99.6)).toBe("100 FCFA");
    expect(formatFcfa(1234567.2)).toBe("1 234 567 FCFA");
  });
  it("formate zéro", () => {
    expect(formatFcfa(0)).toBe("0 FCFA");
  });
  it("refuse un montant qui n'est pas un nombre fini", () => {
    expect(() => formatFcfa(Number.NaN)).toThrow(RangeError);
    expect(() => formatFcfa(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("formatPrice", () => {
  it("ajoute « / mois » à un loyer mensuel", () => {
    expect(formatPrice(450000, "month")).toBe("450 000 FCFA / mois");
  });
  it("ajoute « / an » à un loyer annuel", () => {
    expect(formatPrice(1800000, "year")).toBe("1 800 000 FCFA / an");
  });
  it("n'ajoute aucun suffixe à une vente", () => {
    expect(formatPrice(35000000, "once")).toBe("35 000 000 FCFA");
  });
});
