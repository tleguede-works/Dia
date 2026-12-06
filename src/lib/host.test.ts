import { describe, expect, it } from "vitest";
import { normalizeHost } from "./host";

describe("normalizeHost", () => {
  it("retire le port et passe en minuscules", () => {
    expect(normalizeHost("Demo-Habitat.localhost:3000")).toBe("demo-habitat.localhost");
  });

  it("retire le point final d'un nom de domaine absolu", () => {
    expect(normalizeHost("agence.example.com.")).toBe("agence.example.com");
  });

  it("laisse un nom d'hôte simple tel quel", () => {
    expect(normalizeHost("agence.example.com")).toBe("agence.example.com");
  });
});
