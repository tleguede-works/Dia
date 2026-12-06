import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { informationSchema, visitRequestSchema } from "./schemas";

const valid = {
  reference: "DHA-0002",
  name: "Visiteur Démo",
  phone: "90 00 00 00",
  email: "",
  message: "",
  consent: true,
  turnstileToken: "token",
};
const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("informationSchema", () => {
  it("normalise le numéro en E.164 et vide les champs facultatifs", () => {
    const data = informationSchema.parse(valid);
    expect(data.phone).toBe("+22890000000");
    expect(data.email).toBeNull();
    expect(data.message).toBeNull();
  });

  it("met l'e-mail en minuscules et coupe les espaces", () => {
    const data = informationSchema.parse({
      ...valid,
      email: "  Visiteur@Demo-DIA.test ",
      name: "  Ama  ",
    });
    expect(data.email).toBe("visiteur@demo-dia.test");
    expect(data.name).toBe("Ama");
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(informationSchema.safeParse({ ...valid, name: "A" })).name).toBe(
      fr.site.inquiry.errors.name,
    );
  });

  it("refuse un nom de plus de 80 caractères", () => {
    expect(errorsOf(informationSchema.safeParse({ ...valid, name: "a".repeat(81) })).name).toBe(
      fr.site.inquiry.errors.name,
    );
  });

  it("refuse un numéro incomplet", () => {
    expect(errorsOf(informationSchema.safeParse({ ...valid, phone: "90 00" })).phone).toBe(
      fr.site.inquiry.errors.phone,
    );
  });

  it("refuse une adresse e-mail incomplète", () => {
    expect(errorsOf(informationSchema.safeParse({ ...valid, email: "visiteur@" })).email).toBe(
      fr.site.inquiry.errors.email,
    );
  });

  it("refuse un message de plus de 1 000 caractères", () => {
    expect(
      errorsOf(informationSchema.safeParse({ ...valid, message: "a".repeat(1001) })).message,
    ).toBe(fr.site.inquiry.errors.message);
  });

  it("refuse l'envoi sans consentement", () => {
    expect(errorsOf(informationSchema.safeParse({ ...valid, consent: false })).consent).toBe(
      fr.site.inquiry.errors.consent,
    );
  });

  it("refuse l'envoi sans jeton Turnstile", () => {
    expect(
      errorsOf(informationSchema.safeParse({ ...valid, turnstileToken: "" })).turnstileToken,
    ).toBe(fr.site.inquiry.errors.turnstile);
  });
});

describe("visitRequestSchema", () => {
  const schema = visitRequestSchema("2026-12-06", "2027-01-05");
  const visit = { ...valid, preferredDate: "2026-12-10", preferredPeriod: "morning" };

  it("accepte un jour dans la fenêtre d'aujourd'hui à J+30", () => {
    expect(schema.safeParse(visit).success).toBe(true);
    expect(schema.safeParse({ ...visit, preferredDate: "2026-12-06" }).success).toBe(true);
    expect(schema.safeParse({ ...visit, preferredDate: "2027-01-05" }).success).toBe(true);
  });

  it("refuse un jour passé ou au-delà de J+30", () => {
    expect(
      errorsOf(schema.safeParse({ ...visit, preferredDate: "2026-12-05" })).preferredDate,
    ).toBe(fr.site.inquiry.errors.date);
    expect(
      errorsOf(schema.safeParse({ ...visit, preferredDate: "2027-01-06" })).preferredDate,
    ).toBe(fr.site.inquiry.errors.date);
  });

  it("refuse une date mal écrite", () => {
    expect(errorsOf(schema.safeParse({ ...visit, preferredDate: "demain" })).preferredDate).toBe(
      fr.site.inquiry.errors.date,
    );
  });

  it("refuse un moment inconnu", () => {
    expect(errorsOf(schema.safeParse({ ...visit, preferredPeriod: "soir" })).preferredPeriod).toBe(
      fr.site.inquiry.errors.period,
    );
  });
});
