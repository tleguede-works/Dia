import { describe, expect, it } from "vitest";
import { groupSections, type SectionKey } from "./home-sections";

const sizes = (counts: Partial<Record<SectionKey, number>>) =>
  ({
    featured: Array(counts.featured ?? 0).fill(0),
    new: Array(counts.new ?? 0).fill(0),
    rent: Array(counts.rent ?? 0).fill(0),
    sale: Array(counts.sale ?? 0).fill(0),
    land: Array(counts.land ?? 0).fill(0),
  }) satisfies Record<SectionKey, unknown[]>;

describe("groupSections", () => {
  it("regroupe sur une ligne les rubriques consécutives d'un seul bien", () => {
    const sections = sizes({ new: 6, rent: 5, sale: 1, land: 1 });
    expect(groupSections(["new", "rent", "sale", "land"], sections)).toEqual([
      ["new"],
      ["rent"],
      ["sale", "land"],
    ]);
  });
  it("laisse « À la une » seule même avec un seul bien", () => {
    const sections = sizes({ featured: 1, new: 1, rent: 1 });
    expect(groupSections(["featured", "new", "rent"], sections)).toEqual([
      ["featured"],
      ["new", "rent"],
    ]);
  });
  it("ne met pas plus de trois rubriques sur une ligne", () => {
    const sections = sizes({ new: 1, rent: 1, sale: 1, land: 1 });
    expect(groupSections(["new", "rent", "sale", "land"], sections)).toEqual([
      ["new", "rent", "sale"],
      ["land"],
    ]);
  });
  it("ne regroupe pas une rubrique de plusieurs biens", () => {
    const sections = sizes({ sale: 2, land: 1 });
    expect(groupSections(["sale", "land"], sections)).toEqual([["sale"], ["land"]]);
  });
});
