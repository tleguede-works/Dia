import { describe, expect, it } from "vitest";
import { fr } from "@/i18n/fr";
import {
  inquiryProcessSchema,
  visitCancelSchema,
  visitOutcomeSchema,
  visitScheduleSchema,
} from "./schemas";

const processText = fr.bo.inquiries.process.errors;
const scheduleText = fr.bo.visits.schedule.errors;
const cancelText = fr.bo.visits.cancel.errors;
const outcomeText = fr.bo.visits.outcome.errors;

const errorsOf = (result: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));

describe("inquiryProcessSchema", () => {
  it("accepte de qualifier sans motif", () => {
    expect(inquiryProcessSchema.parse({ action: "qualify", reason: "" }).reason).toBeNull();
  });

  it("refuse une décision inconnue", () => {
    expect(errorsOf(inquiryProcessSchema.safeParse({ action: "delete" })).action).toBe(
      processText.action,
    );
  });

  it("exige un motif pour refuser", () => {
    expect(
      errorsOf(inquiryProcessSchema.safeParse({ action: "refuse", reason: "  " })).reason,
    ).toBe(processText.reason);
  });

  it("refuse un motif de refus de plus de 500 caractères", () => {
    expect(
      errorsOf(inquiryProcessSchema.safeParse({ action: "refuse", reason: "a".repeat(501) }))
        .reason,
    ).toBe(processText.reason);
  });

  it("accepte un refus motivé", () => {
    expect(inquiryProcessSchema.parse({ action: "refuse", reason: "Bien déjà loué" }).reason).toBe(
      "Bien déjà loué",
    );
  });
});

describe("visitScheduleSchema", () => {
  const valid = { date: "2026-12-10", time: "10:30", agentId: "member-1", note: "" };

  it("accepte un jour, une heure et un agent", () => {
    const data = visitScheduleSchema.parse(valid);
    expect(data.date).toBe("2026-12-10");
    expect(data.note).toBeNull();
  });

  it("refuse un jour mal formé", () => {
    expect(errorsOf(visitScheduleSchema.safeParse({ ...valid, date: "10/12/2026" })).date).toBe(
      scheduleText.date,
    );
  });

  it("refuse une heure hors format", () => {
    expect(errorsOf(visitScheduleSchema.safeParse({ ...valid, time: "25:00" })).time).toBe(
      scheduleText.time,
    );
  });

  it("refuse l'absence d'agent", () => {
    expect(errorsOf(visitScheduleSchema.safeParse({ ...valid, agentId: "" })).agentId).toBe(
      scheduleText.agent,
    );
  });

  it("refuse une note de plus de 500 caractères", () => {
    expect(errorsOf(visitScheduleSchema.safeParse({ ...valid, note: "a".repeat(501) })).note).toBe(
      scheduleText.note,
    );
  });
});

describe("visitCancelSchema", () => {
  it("accepte un motif connu", () => {
    expect(visitCancelSchema.parse({ reason: "agency", note: "" }).reason).toBe("agency");
  });

  it("refuse l'absence de motif", () => {
    expect(errorsOf(visitCancelSchema.safeParse({})).reason).toBe(cancelText.reason);
  });

  it("refuse un motif inconnu", () => {
    expect(errorsOf(visitCancelSchema.safeParse({ reason: "bored" })).reason).toBe(
      cancelText.reason,
    );
  });

  it("refuse une précision de plus de 500 caractères", () => {
    expect(
      errorsOf(visitCancelSchema.safeParse({ reason: "agency", note: "a".repeat(501) })).note,
    ).toBe(cancelText.note);
  });
});

describe("visitOutcomeSchema", () => {
  it("accepte « effectuée » et « client absent »", () => {
    expect(visitOutcomeSchema.parse({ outcome: "done" }).outcome).toBe("done");
    expect(visitOutcomeSchema.parse({ outcome: "no_show" }).outcome).toBe("no_show");
  });

  it("refuse un résultat inconnu", () => {
    expect(errorsOf(visitOutcomeSchema.safeParse({ outcome: "maybe" })).outcome).toBe(
      outcomeText.outcome,
    );
  });
});
