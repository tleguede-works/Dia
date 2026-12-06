import { describe, expect, it } from "vitest";
import { DAY_MS, daysSince, isHiddenSince, isStaleSince } from "./freshness";

const NOW = Date.parse("2026-12-06T12:00:00Z");
const ago = (days: number) => new Date(NOW - days * DAY_MS).toISOString();

describe("fraîcheur d'un bien (H.3)", () => {
  it("garde un bien confirmé il y a 30 jours ou moins", () => {
    expect(isStaleSince(ago(30), NOW)).toBe(false);
    expect(isHiddenSince(ago(30), NOW)).toBe(false);
  });

  it("périme un bien confirmé il y a plus de 30 jours, sans le masquer", () => {
    expect(isStaleSince(ago(31), NOW)).toBe(true);
    expect(isHiddenSince(ago(31), NOW)).toBe(false);
  });

  it("masque un bien confirmé il y a plus de 45 jours", () => {
    expect(isHiddenSince(ago(45), NOW)).toBe(false);
    expect(isHiddenSince(ago(46), NOW)).toBe(true);
  });

  it("ne périme pas un bien jamais confirmé (brouillon)", () => {
    expect(daysSince(null, NOW)).toBeNull();
    expect(isStaleSince(null, NOW)).toBe(false);
  });
});
