import { describe, expect, it } from "vitest";
import { formatPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each(["90 00 00 00", "+228 90 00 00 00", "0022890000000", " 90000000 "])(
    "normalise « %s » en +22890000000",
    (input) => {
      expect(normalizePhone(input)).toBe("+22890000000");
    },
  );
  it("garde un numéro d'un autre pays saisi avec son indicatif", () => {
    expect(normalizePhone("+33 6 12 34 56 78")).toBe("+33612345678");
  });
  it.each(["", "abc", "1234", "+228 12", "90 00 00 00 00 00 00"])(
    "rejette le numéro invalide « %s »",
    (input) => {
      expect(normalizePhone(input)).toBeNull();
    },
  );
});

describe("formatPhone", () => {
  it("affiche « +228 90 00 00 00 » depuis un E.164", () => {
    expect(formatPhone("+22890000000")).toBe("+228 90 00 00 00");
  });
  it("renvoie la valeur reçue quand elle n'est pas lisible", () => {
    expect(formatPhone("n'importe quoi")).toBe("n'importe quoi");
  });
});
