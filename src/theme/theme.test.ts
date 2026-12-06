import { describe, expect, it } from "vitest";
import { buildFontFaceCss, buildTokenCss, DARK_SELECTOR } from "./css-variables";
import { theme } from "./theme";
import { resolveColors } from "./tokens";
import {
  allTokenNamesFromDesign,
  BLUR_NAMES,
  COLOR_NAMES,
  DURATION_NAMES,
  EASING_NAMES,
  RADIUS_NAMES,
  SHADOW_NAMES,
  SPACE_NAMES,
  v,
  Z_NAMES,
} from "./vars";

describe("noms de token", () => {
  it("couvrent exactement les tokens de design/tokens.json", () => {
    const listed = [
      ...COLOR_NAMES,
      ...SPACE_NAMES,
      ...RADIUS_NAMES,
      ...SHADOW_NAMES,
      ...DURATION_NAMES,
      ...EASING_NAMES,
      ...BLUR_NAMES,
      ...Z_NAMES,
    ].sort();
    expect(listed).toEqual(allTokenNamesFromDesign().sort());
  });
  it("donnent une référence de variable CSS", () => {
    expect(v("ink-muted")).toBe("var(--ink-muted)");
  });
});

describe("résolution des couleurs", () => {
  it("remplace la référence {brand} du focus par la couleur de marque, dans chaque thème", () => {
    expect(resolveColors("light").focus).toBe(resolveColors("light").brand);
    expect(resolveColors("dark").focus).toBe(resolveColors("dark").brand);
    expect(resolveColors("light").brand).not.toBe(resolveColors("dark").brand);
  });
});

describe("variables CSS", () => {
  const css = buildTokenCss();
  it("définit le thème clair sur :root et le thème sombre sur l'attribut de MUI", () => {
    expect(css).toContain(`:root{`);
    expect(css).toContain(`${DARK_SELECTOR}{`);
    expect(css).toContain(`--surface-100:${resolveColors("light")["surface-100"]};`);
    const dark = css.slice(css.indexOf(DARK_SELECTOR));
    expect(dark).toContain(`--surface-100:${resolveColors("dark")["surface-100"]};`);
  });
  it("porte les espacements, rayons, durées et ombres", () => {
    expect(css).toContain("--space-4:16px;");
    expect(css).toContain("--radius-pill:999px;");
    expect(css).toContain("--duration-fast:140ms;");
    expect(css).toMatch(/--shadow-1:0 1px 2px/);
  });
  it("sert les polices depuis /fonts/ avec font-display swap", () => {
    const fonts = buildFontFaceCss();
    expect(fonts).toContain("url(/fonts/fraunces-latin.woff2)");
    expect(fonts.match(/font-display:swap/g)).toHaveLength(5);
    expect(fonts).not.toContain("url(fonts/");
  });
});

describe("thème MUI", () => {
  it("utilise les variables CSS et le sélecteur par attribut", () => {
    expect(theme.vars).toBeDefined();
    expect(theme.vars?.palette.primary.main).toMatch(/^var\(--mui-palette-primary-main/);
  });
  it("reprend la grille de 4 px, les rayons et la police de DIA", () => {
    expect(theme.spacing(4)).toBe("calc(4 * var(--mui-spacing, 4px))");
    expect(theme.shape.borderRadius).toBe(14);
    expect(theme.typography.fontFamily).toContain("Figtree");
    expect(theme.typography.displayLg.fontFamily).toContain("Fraunces");
  });
  it("garde 16 px au minimum pour le texte courant et la saisie", () => {
    expect(theme.typography.body1.fontSize).toBe("16px");
    expect(theme.typography.body.fontSize).toBe("16px");
  });
  it("donne aux boutons une cible tactile de 44 px", () => {
    const button = theme.components?.MuiButton?.styleOverrides?.root as { minHeight: number };
    expect(button.minHeight).toBe(44);
  });
  it("prend les couleurs du thème clair par défaut", () => {
    expect(theme.palette.primary.main).toBe(resolveColors("light").brand);
    expect(theme.palette.text.primary).toBe(resolveColors("light").ink);
  });
});
