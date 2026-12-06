import { describe, expect, it } from "vitest";
import { isStrongPassword, passwordRuleResults } from "./password-rules";

describe("règles du mot de passe", () => {
  it("accepte un mot de passe de 8 caractères avec majuscule et chiffre", () => {
    expect(isStrongPassword("Harmattan9")).toBe(true);
  });
  it("refuse un mot de passe trop court", () => {
    expect(passwordRuleResults("Ab1")).toEqual({ minLength: false, uppercase: true, digit: true });
  });
  it("refuse l'absence de majuscule ou de chiffre", () => {
    expect(passwordRuleResults("harmattan9").uppercase).toBe(false);
    expect(passwordRuleResults("Harmattan").digit).toBe(false);
  });
  it("compte une majuscule accentuée", () => {
    expect(passwordRuleResults("élan1234").uppercase).toBe(false);
    expect(passwordRuleResults("Élan1234").uppercase).toBe(true);
  });
});
