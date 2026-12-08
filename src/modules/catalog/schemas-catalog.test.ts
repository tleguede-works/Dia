import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { featureSchema, neighborhoodSchema, typeSchema } from "./schemas-catalog";

const text = fr.bo.catalog;

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("typeSchema", () => {
  const valid = { name: "Entrepôt", icon: "building", isActive: true };

  it("accepte un type complet", () => {
    expect(typeSchema.parse(valid).name).toBe("Entrepôt");
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(typeSchema.safeParse({ ...valid, name: "A" })).name).toBe(
      text.types.form.errors.name,
    );
  });

  it("refuse un nom de plus de 40 caractères", () => {
    expect(errorsOf(typeSchema.safeParse({ ...valid, name: "a".repeat(41) })).name).toBe(
      text.types.form.errors.name,
    );
  });

  it("refuse l'absence d'icône", () => {
    expect(errorsOf(typeSchema.safeParse({ ...valid, icon: "" })).icon).toBe(
      text.types.form.errors.icon,
    );
  });
});

describe("featureSchema", () => {
  const valid = {
    name: "Climatisation",
    icon: "check",
    valueType: "bool",
    unit: "",
    category: "interior",
    isFilterable: true,
    isActive: true,
  };

  it("vide une unité facultative", () => {
    expect(featureSchema.parse(valid).unit).toBeNull();
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(featureSchema.safeParse({ ...valid, name: "A" })).name).toBe(
      text.features.form.errors.name,
    );
  });

  it("refuse l'absence d'icône", () => {
    expect(errorsOf(featureSchema.safeParse({ ...valid, icon: "" })).icon).toBe(
      text.features.form.errors.icon,
    );
  });

  it("refuse un type de valeur inconnu", () => {
    expect(errorsOf(featureSchema.safeParse({ ...valid, valueType: "date" })).valueType).toBe(
      text.features.form.errors.valueType,
    );
  });

  it("refuse une catégorie inconnue", () => {
    expect(errorsOf(featureSchema.safeParse({ ...valid, category: "roof" })).category).toBe(
      text.features.form.errors.category,
    );
  });

  it("refuse une unité de plus de 20 caractères", () => {
    expect(errorsOf(featureSchema.safeParse({ ...valid, unit: "a".repeat(21) })).unit).toBe(
      text.features.form.errors.unit,
    );
  });
});

describe("neighborhoodSchema", () => {
  const valid = { name: "Avépozo", isActive: true };

  it("accepte un quartier", () => {
    expect(neighborhoodSchema.parse(valid).name).toBe("Avépozo");
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(neighborhoodSchema.safeParse({ ...valid, name: "A" })).name).toBe(
      text.neighborhoods.form.errors.name,
    );
  });

  it("refuse un nom de plus de 60 caractères", () => {
    expect(errorsOf(neighborhoodSchema.safeParse({ ...valid, name: "a".repeat(61) })).name).toBe(
      text.neighborhoods.form.errors.name,
    );
  });
});
