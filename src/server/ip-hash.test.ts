import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { clientIp, hashIp } = await import("./ip-hash");

describe("hashIp", () => {
  it("produit 64 caractères hexadécimaux, stables pour une même IP", () => {
    const hash = hashIp("203.0.113.7", "sel");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashIp("203.0.113.7", "sel")).toBe(hash);
  });

  it("change avec le sel et avec l'IP, et ne contient jamais l'IP", () => {
    expect(hashIp("203.0.113.7", "autre")).not.toBe(hashIp("203.0.113.7", "sel"));
    expect(hashIp("203.0.113.8", "sel")).not.toBe(hashIp("203.0.113.7", "sel"));
    expect(hashIp("203.0.113.7", "sel")).not.toContain("203");
  });
});

describe("clientIp", () => {
  it("prend la première adresse de la liste", () => {
    expect(clientIp("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
  });

  it("renvoie « unknown » sans en-tête", () => {
    expect(clientIp(null)).toBe("unknown");
    expect(clientIp("")).toBe("unknown");
  });
});
