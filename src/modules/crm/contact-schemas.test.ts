import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { anonymizeContactSchema, contactSchema, contactStageSchema } from "./schemas";

const text = fr.bo.contacts;

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("contactSchema", () => {
  const valid = { name: "Visiteur Démo", phone: "90 00 00 00", email: "" };

  it("normalise le numéro et vide l'e-mail facultatif", () => {
    const data = contactSchema.parse(valid);
    expect(data.phone).toBe("+22890000000");
    expect(data.email).toBeNull();
  });

  it("met l'e-mail en minuscules", () => {
    expect(contactSchema.parse({ ...valid, email: " Visiteur@Demo-DIA.test " }).email).toBe(
      "visiteur@demo-dia.test",
    );
  });

  it("refuse un nom trop court", () => {
    expect(errorsOf(contactSchema.safeParse({ ...valid, name: "A" })).name).toBe(
      text.form.errors.name,
    );
  });

  it("refuse un nom de plus de 80 caractères", () => {
    expect(errorsOf(contactSchema.safeParse({ ...valid, name: "a".repeat(81) })).name).toBe(
      text.form.errors.name,
    );
  });

  it("refuse un numéro incomplet", () => {
    expect(errorsOf(contactSchema.safeParse({ ...valid, phone: "90 00" })).phone).toBe(
      text.form.errors.phone,
    );
  });

  it("refuse une adresse e-mail incomplète", () => {
    expect(errorsOf(contactSchema.safeParse({ ...valid, email: "visiteur@" })).email).toBe(
      text.form.errors.email,
    );
  });
});

describe("contactStageSchema", () => {
  it("accepte un changement d'étape seul", () => {
    expect(contactStageSchema.parse({ stage: "won" }).stage).toBe("won");
  });

  it("accepte une note seule", () => {
    const data = contactStageSchema.parse({ note: "Rappeler la semaine prochaine." });
    expect(data.stage).toBeUndefined();
    expect(data.note).toBe("Rappeler la semaine prochaine.");
  });

  it("refuse une étape inconnue", () => {
    expect(errorsOf(contactStageSchema.safeParse({ stage: "bored" })).stage).toBeDefined();
  });

  it("exige une étape ou une note", () => {
    expect(errorsOf(contactStageSchema.safeParse({ note: "  " })).stage).toBe(
      text.stage.errors.selection,
    );
  });

  it("refuse une note de plus de 1 000 caractères", () => {
    expect(errorsOf(contactStageSchema.safeParse({ note: "a".repeat(1001) })).note).toBe(
      text.stage.errors.note,
    );
  });
});

describe("anonymizeContactSchema", () => {
  it("exige la confirmation", () => {
    expect(errorsOf(anonymizeContactSchema.safeParse({ confirm: false })).confirm).toBe(
      text.anonymize.errors.confirm,
    );
  });

  it("accepte une confirmation explicite", () => {
    expect(anonymizeContactSchema.parse({ confirm: true }).confirm).toBe(true);
  });
});
