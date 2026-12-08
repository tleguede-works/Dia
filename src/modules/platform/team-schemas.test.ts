import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import { memberActiveSchema, memberRoleSchema, teamInviteSchema } from "./schemas";

const text = fr.bo.team;

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("teamInviteSchema", () => {
  it("accepte une adresse et un rôle", () => {
    expect(teamInviteSchema.parse({ email: "Agent@Demo-DIA.test", role: "agent" }).email).toBe(
      "agent@demo-dia.test",
    );
  });

  it("refuse une adresse incomplète", () => {
    expect(errorsOf(teamInviteSchema.safeParse({ email: "agent@", role: "agent" })).email).toBe(
      text.invite.errors.email,
    );
  });

  it("refuse un rôle inconnu", () => {
    expect(errorsOf(teamInviteSchema.safeParse({ email: "a@b.test", role: "owner" })).role).toBe(
      text.invite.errors.role,
    );
  });
});

describe("memberRoleSchema", () => {
  it("accepte les trois rôles", () => {
    for (const role of ["manager", "secretary", "agent"] as const) {
      expect(memberRoleSchema.parse({ role }).role).toBe(role);
    }
  });

  it("refuse un rôle inconnu", () => {
    expect(errorsOf(memberRoleSchema.safeParse({ role: "owner" })).role).toBe(
      text.member.errors.role,
    );
  });
});

describe("memberActiveSchema", () => {
  it("accepte un booléen", () => {
    expect(memberActiveSchema.parse({ active: false }).active).toBe(false);
  });

  it("refuse une valeur qui n'est pas un booléen", () => {
    expect(errorsOf(memberActiveSchema.safeParse({ active: "non" })).active).toBe(
      text.member.errors.active,
    );
  });
});
