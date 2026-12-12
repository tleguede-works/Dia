import { describe, expect, it } from "vitest";
import { allFields } from "@/lib/forms/fields";
import {
  cancelVisitSteps,
  inquirySteps,
  visitCreateSteps,
  visitScheduleSteps,
  visitStatusSteps,
} from "./forms";

const agents = [{ value: "agent-1", label: "Agent Démo" }];

describe("formulaires du module crm", () => {
  it("exige date, heure et agent pour programmer ou déplacer une visite", () => {
    const fields = allFields(visitScheduleSteps({ agents }));
    expect(fields.map((f) => f.name)).toEqual(["date", "time", "agent"]);
    expect(fields.every((f) => f.required)).toBe(true);
  });

  it("ajoute le contact et le bien à la création depuis une fiche contact", () => {
    const fields = allFields(
      visitCreateSteps({
        contacts: [{ value: "contact-1", label: "Visiteur" }],
        properties: [{ value: "bien-1", label: "DHA-0002 · Appartement" }],
        agents,
      }),
    );
    expect(fields.map((f) => f.name)).toEqual(["contact", "property", "date", "time", "agent"]);
  });

  it("n'exige le motif du refus que lorsque la demande est refusée", () => {
    const reason = (outcome: string) =>
      allFields(inquirySteps(outcome === "refused")).find((f) => f.name === "reason")?.required;
    expect(reason("refused")).toBe(true);
    expect(reason("qualified")).toBe(false);
    expect(reason("closed")).toBe(false);
  });

  it("propose les motifs d'annulation du MVP, sans paiement", () => {
    const reason = allFields(cancelVisitSteps()).find((f) => f.name === "reason");
    const values = reason?.options?.map((option) => option.value) ?? [];
    expect(reason?.kind).toBe("radio");
    expect(reason?.required).toBe(true);
    expect(values).toContain("property_unavailable");
    expect(values).not.toContain("payment_expired");
  });

  it("ne propose que « effectuée » ou « client absent » après l'heure", () => {
    const outcome = allFields(visitStatusSteps()).find((f) => f.name === "outcome");
    expect(outcome?.options?.map((option) => option.value)).toEqual(["done", "no_show"]);
  });
});
