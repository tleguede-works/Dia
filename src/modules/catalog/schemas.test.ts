import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import {
  MAX_PHOTOS,
  archivePropertySchema,
  confirmPropertySchema,
  featurePropertySchema,
  propertySchema,
} from "./schemas";

const text = fr.bo.properties.form.errors;
const archiveText = fr.bo.properties.archive.errors;

const valid = {
  title: "Villa à Adidogomé",
  transaction: "sale",
  typeId: "type-villa",
  neighborhoodId: "nb-adidogome",
  price: "45000000",
  period: "once",
  description: "",
  advanceMonths: "",
  depositMonths: "",
  featureIds: [],
  photoCount: 3,
  landmark: "",
  address: "",
  accessNotes: "",
};

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("propertySchema", () => {
  it("accepte un bien complet et convertit prix, mois et photos", () => {
    const data = propertySchema.parse(valid);
    expect(data.price).toBe(45_000_000);
    expect(data.advanceMonths).toBeNull();
    expect(data.photoCount).toBe(3);
  });

  it("vide les champs facultatifs laissés vides", () => {
    const data = propertySchema.parse(valid);
    expect(data.description).toBeNull();
    expect(data.landmark).toBeNull();
    expect(data.address).toBeNull();
    expect(data.accessNotes).toBeNull();
  });

  it("accepte un brouillon sans prix", () => {
    expect(propertySchema.parse({ ...valid, price: "" }).price).toBeNull();
  });

  it("refuse un titre trop court", () => {
    expect(errorsOf(propertySchema.safeParse({ ...valid, title: "A" })).title).toBe(text.title);
  });

  it("refuse un titre de plus de 120 caractères", () => {
    expect(errorsOf(propertySchema.safeParse({ ...valid, title: "a".repeat(121) })).title).toBe(
      text.title,
    );
  });

  it("refuse une transaction inconnue", () => {
    expect(
      errorsOf(propertySchema.safeParse({ ...valid, transaction: "barter" })).transaction,
    ).toBe(text.transaction);
  });

  it("refuse un prix à décimales", () => {
    expect(errorsOf(propertySchema.safeParse({ ...valid, price: "12,5" })).price).toBe(text.price);
  });

  it("refuse un prix nul", () => {
    expect(errorsOf(propertySchema.safeParse({ ...valid, price: "0" })).price).toBe(text.price);
  });

  it("refuse une périodicité inconnue", () => {
    expect(errorsOf(propertySchema.safeParse({ ...valid, period: "week" })).period).toBe(
      text.period,
    );
  });

  it("refuse un nombre de mois au-delà de 12", () => {
    expect(
      errorsOf(propertySchema.safeParse({ ...valid, advanceMonths: "13" })).advanceMonths,
    ).toBe(text.months);
  });

  it("refuse une description de plus de 5 000 caractères", () => {
    expect(
      errorsOf(propertySchema.safeParse({ ...valid, description: "a".repeat(5001) })).description,
    ).toBe(text.description);
  });

  it("refuse un repère de plus de 120 caractères", () => {
    expect(
      errorsOf(propertySchema.safeParse({ ...valid, landmark: "a".repeat(121) })).landmark,
    ).toBe(text.landmark);
  });

  it("refuse plus de 30 photos", () => {
    expect(
      errorsOf(propertySchema.safeParse({ ...valid, photoCount: MAX_PHOTOS + 1 })).photoCount,
    ).toBe(text.photosMax(MAX_PHOTOS));
  });
});

describe("featurePropertySchema", () => {
  it("accepte une date AAAA-MM-JJ", () => {
    expect(featurePropertySchema.parse({ until: "2026-12-31" }).until).toBe("2026-12-31");
  });

  it("refuse une date mal formée", () => {
    expect(errorsOf(featurePropertySchema.safeParse({ until: "31/12/2026" })).until).toBe(
      fr.bo.properties.feature.errors.until,
    );
  });
});

describe("archivePropertySchema", () => {
  it("accepte un motif connu", () => {
    expect(archivePropertySchema.parse({ reason: "sold" }).reason).toBe("sold");
  });

  it("refuse un motif absent", () => {
    expect(errorsOf(archivePropertySchema.safeParse({})).reason).toBe(archiveText.reason);
  });

  it("refuse un motif inconnu", () => {
    expect(errorsOf(archivePropertySchema.safeParse({ reason: "bored" })).reason).toBe(
      archiveText.reason,
    );
  });
});

describe("confirmPropertySchema", () => {
  it("vide une note facultative", () => {
    expect(confirmPropertySchema.parse({ note: "  " }).note).toBeNull();
  });

  it("refuse une note de plus de 500 caractères", () => {
    expect(errorsOf(confirmPropertySchema.safeParse({ note: "a".repeat(501) })).note).toBe(
      text.accessNotes,
    );
  });
});
