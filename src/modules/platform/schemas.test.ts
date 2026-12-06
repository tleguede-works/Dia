import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import {
  forgotPasswordSchema,
  invitationSchema,
  loginSchema,
  newPasswordSchema,
  profileSchema,
} from "./schemas";

const errorsOf = (r: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((r.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));
const text = fr.bo.auth.errors;

describe("loginSchema", () => {
  it("normalise l'e-mail en minuscules", () => {
    expect(loginSchema.parse({ email: " Agent@Demo-DIA.test ", password: "x" }).email).toBe(
      "agent@demo-dia.test",
    );
  });
  it("refuse une adresse incomplète et un mot de passe vide", () => {
    expect(errorsOf(loginSchema.safeParse({ email: "agent@", password: "" }))).toEqual({
      email: text.email,
      password: text.password,
    });
  });
});

describe("forgotPasswordSchema", () => {
  it("refuse une adresse incomplète", () => {
    expect(errorsOf(forgotPasswordSchema.safeParse({ email: "nope" })).email).toBe(text.email);
  });
});

describe("newPasswordSchema", () => {
  const ok = { token: "t", password: "Demo2026x", confirm: "Demo2026x" };
  it("accepte un mot de passe conforme et confirmé", () => {
    expect(newPasswordSchema.safeParse(ok).success).toBe(true);
  });
  it("refuse un mot de passe trop faible", () => {
    expect(
      errorsOf(newPasswordSchema.safeParse({ ...ok, password: "demo", confirm: "demo" })).password,
    ).toBe(text.weakPassword);
  });
  it("refuse deux mots de passe différents, sur le champ de confirmation", () => {
    expect(errorsOf(newPasswordSchema.safeParse({ ...ok, confirm: "Autre2026x" })).confirm).toBe(
      text.mismatch,
    );
  });
});

describe("invitationSchema", () => {
  const ok = { token: "t", name: "Ama Démo", password: "Demo2026x" };
  it("accepte un nom et un mot de passe conformes", () => {
    expect(invitationSchema.safeParse(ok).success).toBe(true);
  });
  it("refuse un nom trop court", () => {
    expect(errorsOf(invitationSchema.safeParse({ ...ok, name: "A" })).name).toBe(text.name);
  });
});

describe("profileSchema", () => {
  it("accepte un mot de passe vide : il reste inchangé", () => {
    expect(profileSchema.safeParse({ name: "Ama Démo", phone: "", password: "" }).success).toBe(
      true,
    );
  });
  it("refuse un nouveau mot de passe trop faible", () => {
    expect(
      errorsOf(profileSchema.safeParse({ name: "Ama", phone: "", password: "abc" })).password,
    ).toBe(text.weakPassword);
  });
});
