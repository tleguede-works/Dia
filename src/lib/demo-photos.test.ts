import { describe, expect, it } from "vitest";
import { demoPhotoVariants, hasDemoPhotos } from "./demo-photos";

describe("photos de démonstration", () => {
  it("détecte les photos présentes dans public/demo/", () => {
    expect(hasDemoPhotos()).toBe(true);
  });

  it("construit les trois variantes d'un emplacement", () => {
    expect(demoPhotoVariants("villa", 2)).toEqual({
      list: "/demo/villa-2-list.webp",
      detail: "/demo/villa-2-detail.webp",
      og: "/demo/villa-2-og.jpg",
    });
  });
});
