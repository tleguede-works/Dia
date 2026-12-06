import { describe, expect, it } from "vitest";
import { brandCss, brandScopeClass, resolveBrand } from "./brand";
import { contrastRatio, hexChannels, isHexColor, mixHex } from "./contrast";
import { resolveColors } from "./tokens";

describe("contrastRatio", () => {
  it("vaut 21 entre le noir et le blanc", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
  });
  it("vaut 1 entre deux couleurs identiques", () => {
    expect(contrastRatio("#22386B", "#22386B")).toBeCloseTo(1, 5);
  });
  it("est symétrique", () => {
    expect(contrastRatio("#22386B", "#FAF5EC")).toBeCloseTo(
      contrastRatio("#FAF5EC", "#22386B"),
      10,
    );
  });
  it("refuse une couleur qui n'est pas #RRGGBB", () => {
    expect(() => contrastRatio("rouge", "#FFFFFF")).toThrow(RangeError);
  });
});

describe("isHexColor et hexChannels", () => {
  it("n'accepte que #RRGGBB", () => {
    expect(isHexColor("#1F5C4D")).toBe(true);
    expect(isHexColor("#1f5c4d")).toBe(true);
    expect(isHexColor("#fff")).toBe(false);
    expect(isHexColor("1F5C4D")).toBe(false);
    expect(isHexColor("#1F5C4D; background:red")).toBe(false);
  });
  it("sépare les canaux par des espaces", () => {
    expect(hexChannels("#22386B")).toBe("34 56 107");
  });
});

describe("resolveBrand", () => {
  it("accepte la couleur de l'agence de démonstration dans le thème clair", () => {
    const result = resolveBrand("#1F5C4D");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.light.brand).toBe("#1F5C4D");
      expect(contrastRatio(result.light.onBrand, result.light.brand)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("normalise la couleur en majuscules sans la modifier", () => {
    const result = resolveBrand("#1f5c4d");
    expect(result.ok && result.light.brand).toBe("#1F5C4D");
  });
  it("éclaircit la couleur pour le thème sombre jusqu'à un contraste de 4,5:1", () => {
    const result = resolveBrand("#1F5C4D");
    if (!result.ok || !result.dark) throw new Error("couleur de démonstration refusée");
    const surfaces = resolveColors("dark");
    expect(result.dark.brand).not.toBe(result.light.brand);
    expect(contrastRatio(result.dark.brand, surfaces["surface-100"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(result.dark.brand, surfaces["surface-raised"])).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(contrastRatio(result.dark.onBrand, result.dark.brand)).toBeGreaterThanOrEqual(4.5);
  });
  it("garde la teinte de l'agence en thème sombre : la variante reste proche de la couleur d'origine", () => {
    const result = resolveBrand("#22386B");
    if (!result.ok || !result.dark) throw new Error("couleur refusée");
    expect(result.dark.brand).not.toBe("#FFFFFF");
    expect(result.dark.brand.slice(1, 3) <= result.dark.brand.slice(5, 7)).toBe(true); // bleu dominant
  });
  it("refuse une couleur trop claire pour le texte sur fond clair", () => {
    expect(resolveBrand("#FFD700")).toEqual({ ok: false, reason: "low_contrast" });
    expect(resolveBrand("#FAF5EC")).toEqual({ ok: false, reason: "low_contrast" });
  });
  it("refuse une saisie qui n'est pas une couleur", () => {
    expect(resolveBrand("rouge")).toEqual({ ok: false, reason: "invalid_color" });
    expect(resolveBrand("#12345")).toEqual({ ok: false, reason: "invalid_color" });
    expect(resolveBrand("#22386B;}body{display:none")).toEqual({
      ok: false,
      reason: "invalid_color",
    });
  });
  it("accepte la limite de 4,5:1 et refuse en dessous", () => {
    // #767676 sur blanc donne ~4,54:1 ; sur la surface DIA crème, le contraste est un peu plus bas.
    const grey = resolveBrand("#767676");
    expect(grey.ok).toBe(false);
    expect(contrastRatio("#767676", resolveColors("light")["surface-100"])).toBeLessThan(4.5);
    expect(resolveBrand("#6B6B6B").ok).toBe(true);
  });
});

describe("brandCss", () => {
  it("ne remplace que les jetons de marque, dans les deux thèmes quand c'est possible", () => {
    const result = resolveBrand("#1F5C4D");
    if (!result.ok) throw new Error("couleur de démonstration refusée");
    const css = brandCss("dia-brand-1f5c4d", result);
    expect(css).toContain(".dia-brand-1f5c4d{--brand:#1F5C4D;");
    expect(css).toContain("--on-brand:");
    expect(css).toContain("--mui-palette-primary-mainChannel:31 92 77");
    expect(css).not.toContain("--terre");
    expect(css).not.toContain("--ochre");
    expect(css).not.toContain("--positive");
  });
  it("ajoute la règle du thème sombre avec la variante éclaircie", () => {
    const result = resolveBrand("#1F5C4D");
    if (!result.ok || !result.dark) throw new Error("couleur de démonstration refusée");
    expect(brandCss("a", result)).toContain(
      `[data-mui-color-scheme="dark"] .a{--brand:${result.dark.brand};`,
    );
  });
  it("n'écrit aucune règle sombre quand aucune variante lisible n'existe", () => {
    const result = resolveBrand("#1F5C4D");
    if (!result.ok) throw new Error("couleur de démonstration refusée");
    expect(brandCss("a", { ...result, dark: null })).not.toContain("data-mui-color-scheme");
  });
});

describe("brandScopeClass", () => {
  it("fabrique une classe depuis la couleur", () => {
    expect(brandScopeClass("#1F5C4D")).toBe("dia-brand-1f5c4d");
  });
});

describe("mixHex", () => {
  it("renvoie la première couleur à 0 et la seconde à 1", () => {
    expect(mixHex("#22386B", "#FFFFFF", 0)).toBe("#22386B");
    expect(mixHex("#22386B", "#FFFFFF", 1)).toBe("#FFFFFF");
  });
  it("mélange à moitié", () => {
    expect(mixHex("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});
