import { describe, expect, it } from "vitest";
import { PERMISSIONS, can, scopeOf } from "./permissions";

describe("matrice des permissions du MVP (G.2)", () => {
  it("donne toutes les permissions au gestionnaire, sauf être assigné à une visite", () => {
    for (const permission of PERMISSIONS) {
      expect(can("manager", permission)).toBe(permission !== "visit.be_assigned");
    }
  });

  it("limite le secrétariat : ni publication, ni archivage, ni catalogue, ni équipe, ni réglages", () => {
    for (const closed of [
      "property.publish",
      "property.archive",
      "property.feature",
      "catalog.manage",
      "team.manage",
      "settings.manage",
      "contact.delete",
    ] as const) {
      expect(can("secretary", closed)).toBe(false);
    }
    expect(scopeOf("secretary", "visit.update_status")).toBe("all");
  });

  it("donne à l'agent des droits « siens » sur ses biens, demandes, visites et contacts", () => {
    for (const permission of [
      "property.confirm",
      "property.exact_address",
      "inquiry.read",
      "inquiry.process",
      "visit.read",
      "visit.update_status",
      "contact.read",
    ] as const) {
      expect(scopeOf("agent", permission)).toBe("own");
    }
  });

  it("ferme à l'agent la création, la conversion en visite et l'annulation", () => {
    for (const closed of [
      "property.create",
      "property.update",
      "visit.create",
      "visit.cancel",
      "contact.create",
      "contact.update",
    ] as const) {
      expect(can("agent", closed)).toBe(false);
    }
  });

  it("n'accepte d'être assigné à une visite que pour l'agent", () => {
    expect(can("agent", "visit.be_assigned")).toBe(true);
    expect(can("secretary", "visit.be_assigned")).toBe(false);
  });
});
