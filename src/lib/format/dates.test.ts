import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMEZONE,
  formDate,
  formTime,
  formatDate,
  formatDateLong,
  formatTime,
  todayIn,
} from "./dates";

describe("formats de date et d'heure", () => {
  it("formate « 05/12/2026 »", () => {
    expect(formatDate("2026-12-05T10:00:00Z")).toBe("05/12/2026");
  });
  it("formate la forme longue avec le vrai jour de la semaine", () => {
    // H.10 donne « vendredi 5 décembre 2026 » en exemple, mais le 5 décembre 2026 est un samedi.
    expect(formatDateLong("2026-12-04T10:00:00Z")).toBe("vendredi 4 décembre 2026");
    expect(formatDateLong("2026-12-05T10:00:00Z")).toBe("samedi 5 décembre 2026");
  });
  it("formate « 14 h 30 »", () => {
    expect(formatTime("2026-12-05T14:30:00Z")).toBe("14 h 30");
  });
  it("garde le zéro des minutes", () => {
    expect(formatTime("2026-12-05T09:05:00Z")).toBe("9 h 05");
  });
  it("utilise le fuseau Africa/Lome par défaut, sans heure d'été", () => {
    expect(DEFAULT_TIMEZONE).toBe("Africa/Lome");
    expect(formatTime("2026-07-01T14:30:00Z")).toBe("14 h 30");
  });
  it("affiche dans le fuseau demandé et non dans celui de la machine", () => {
    expect(formatTime("2026-12-05T13:30:00Z", "Europe/Paris")).toBe("14 h 30");
    expect(formatDate("2026-12-05T23:30:00Z", "Europe/Paris")).toBe("06/12/2026");
    expect(formatDate("2026-12-05T23:30:00Z")).toBe("05/12/2026");
  });
});

describe("valeurs des champs de formulaire", () => {
  it("donne la date au format AAAA-MM-JJ et l'heure au format HH:mm du fuseau", () => {
    expect(formDate("2026-12-05T10:00:00Z")).toBe("2026-12-05");
    expect(formTime("2026-12-05T09:05:00Z")).toBe("09:05");
    expect(formTime("2026-12-05T13:30:00Z", "Europe/Paris")).toBe("14:30");
  });
});

describe("todayIn", () => {
  it("donne le jour calendaire du fuseau, pas celui de l'UTC", () => {
    const lateEvening = Date.parse("2026-12-05T23:30:00Z");
    expect(todayIn("Africa/Lome", lateEvening)).toBe("2026-12-05");
    expect(todayIn("Europe/Paris", lateEvening)).toBe("2026-12-06");
  });
});

describe("addDays", () => {
  it("ajoute des jours en passant le mois et l'année", async () => {
    const { addDays } = await import("./dates");
    expect(addDays("2026-12-06", 30)).toBe("2027-01-05");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
