import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { DEFAULT_BRAND_COLOR } from "@/theme/brand";
import { identitySchema, legalTextsSchema, visitSettingsSchema } from "./settings-schemas";

const text = fr.bo.settings;

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("identitySchema", () => {
  const valid = {
    name: "Demo Habitat",
    primaryColor: DEFAULT_BRAND_COLOR,
    phone: "90 00 00 01",
    whatsapp: "",
    email: "",
    address: "",
    openingHours: "",
  };

  it("normalise le téléphone et vide les champs facultatifs", () => {
    const data = identitySchema.parse(valid);
    expect(data.phone).toBe("+22890000001");
    expect(data.whatsapp).toBeNull();
    expect(data.email).toBeNull();
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(identitySchema.safeParse({ ...valid, name: "A" })).name).toBe(
      text.identity.errors.name,
    );
  });

  it("refuse un nom de plus de 80 caractères", () => {
    expect(errorsOf(identitySchema.safeParse({ ...valid, name: "a".repeat(81) })).name).toBe(
      text.identity.errors.name,
    );
  });

  it("refuse une adresse de plus de 200 caractères", () => {
    expect(errorsOf(identitySchema.safeParse({ ...valid, address: "a".repeat(201) })).address).toBe(
      text.identity.errors.address,
    );
  });

  it("refuse des horaires de plus de 200 caractères", () => {
    expect(
      errorsOf(identitySchema.safeParse({ ...valid, openingHours: "a".repeat(201) })).openingHours,
    ).toBe(text.identity.errors.openingHours);
  });

  it("refuse une couleur mal formée", () => {
    expect(
      errorsOf(identitySchema.safeParse({ ...valid, primaryColor: "vert" })).primaryColor,
    ).toBe(text.identity.errors.colorInvalid);
  });

  it("refuse un numéro incomplet", () => {
    expect(errorsOf(identitySchema.safeParse({ ...valid, phone: "90 00" })).phone).toBe(
      text.identity.errors.phone,
    );
  });

  it("refuse une adresse e-mail incomplète", () => {
    expect(errorsOf(identitySchema.safeParse({ ...valid, email: "contact@" })).email).toBe(
      text.identity.errors.email,
    );
  });
});

describe("visitSettingsSchema", () => {
  const valid = { mode: "on_request", fee: "0", responseDelay: "24", minPhotos: "3" };

  it("convertit les nombres", () => {
    const data = visitSettingsSchema.parse(valid);
    expect(data.fee).toBe(0);
    expect(data.responseDelay).toBe(24);
    expect(data.minPhotos).toBe(3);
  });

  it("refuse un mode inconnu", () => {
    expect(errorsOf(visitSettingsSchema.safeParse({ ...valid, mode: "slots" })).mode).toBe(
      text.visits.errors.mode,
    );
  });

  it("refuse des frais à décimales", () => {
    expect(errorsOf(visitSettingsSchema.safeParse({ ...valid, fee: "12,5" })).fee).toBe(
      text.visits.errors.fee,
    );
  });

  it("refuse un délai hors bornes", () => {
    expect(
      errorsOf(visitSettingsSchema.safeParse({ ...valid, responseDelay: "0" })).responseDelay,
    ).toBe(text.visits.errors.responseDelay);
  });

  it("refuse un minimum de photos hors bornes", () => {
    expect(errorsOf(visitSettingsSchema.safeParse({ ...valid, minPhotos: "11" })).minPhotos).toBe(
      text.visits.errors.minPhotos,
    );
  });
});

describe("legalTextsSchema", () => {
  it("vide les textes non saisis", () => {
    const data = legalTextsSchema.parse({ legal_notice: "", privacy: "", terms: "" });
    expect(data.legal_notice).toBeNull();
    expect(data.terms).toBeNull();
  });

  it("refuse un texte de plus de 20 000 caractères", () => {
    expect(
      errorsOf(
        legalTextsSchema.safeParse({
          legal_notice: "a".repeat(20_001),
          privacy: "",
          terms: "",
        }),
      ).legal_notice,
    ).toBe(text.legal.errors.body);
  });
});
