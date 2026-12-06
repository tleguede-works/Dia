import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { fieldMessages, schemaFromFields, type FieldDef } from "./fields";

const defs: FieldDef[] = [
  { name: "title", label: "Titre", kind: "text", required: true, max: 120 },
  { name: "price", label: "Prix", kind: "number", required: true, min: 1 },
  { name: "email", label: "E-mail", kind: "email" },
  { name: "phone", label: "Téléphone", kind: "phone" },
  {
    name: "mode",
    label: "Mode",
    kind: "select",
    required: true,
    options: [{ value: "a", label: "A" }],
  },
  { name: "consent", label: "Accord", kind: "checkbox", required: true },
  { name: "color", label: "Couleur", kind: "color", required: true },
  { name: "photos", label: "Photos", kind: "photos", required: true, min: 3 },
];
const valid = {
  title: "Villa",
  price: "150000",
  email: "",
  phone: "",
  mode: "a",
  consent: true,
  color: "#1F5C4D",
  photos: 3,
};
const check = (patch: object) => {
  const result = schemaFromFields(defs).safeParse({ ...valid, ...patch });
  return result.success ? {} : fieldMessages(result.error);
};

describe("schemaFromFields", () => {
  it("accepte une saisie valide", () => {
    expect(check({})).toEqual({});
  });
  it("exige un champ obligatoire et borne la longueur", () => {
    expect(check({ title: "" }).title).toBe(fr.defForm.errors.required);
    expect(check({ title: "a".repeat(121) }).title).toBe(fr.defForm.errors.tooLong(120));
  });
  it("refuse un nombre illisible ou sous le minimum", () => {
    expect(check({ price: "abc" }).price).toBe(fr.defForm.errors.number);
    expect(check({ price: "0" }).price).toBe(fr.defForm.errors.number);
  });
  it("refuse un e-mail ou un numéro incomplet, accepte le vide facultatif", () => {
    expect(check({ email: "a@" }).email).toBe(fr.defForm.errors.email);
    expect(check({ phone: "90 00" }).phone).toBe(fr.defForm.errors.phone);
    expect(check({ phone: "90 00 00 00" })).toEqual({});
  });
  it("refuse une valeur hors liste, une case non cochée, une couleur mal écrite", () => {
    expect(check({ mode: "z" }).mode).toBe(fr.defForm.errors.choice);
    expect(check({ consent: false }).consent).toBe(fr.defForm.errors.required);
    expect(check({ color: "vert" }).color).toBe(fr.defForm.errors.color);
  });
  it("exige le nombre minimal de photos", () => {
    expect(check({ photos: 2 }).photos).toBe(fr.defForm.errors.photos(3));
  });
});
