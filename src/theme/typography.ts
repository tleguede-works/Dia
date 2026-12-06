import type { CSSProperties, TypographyVariantsOptions } from "@mui/material/styles";
import { fontFamilies, typeGroups } from "./tokens";

const toCamel = (name: string) =>
  name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

/** Un style de `design/tokens.json` en propriétés CSS, avec chiffres tabulaires pour les prix. */
function toStyle(
  style: (typeof typeGroups)[number]["styles"][number],
  family: "display" | "sans",
): CSSProperties {
  return {
    fontFamily: fontFamilies[family],
    fontSize: style.fontSize,
    lineHeight: style.lineHeight,
    fontWeight: style.fontWeight,
    ...(style.letterSpacing ? { letterSpacing: style.letterSpacing } : {}),
    fontVariantNumeric: "tabular-nums",
  };
}

export function buildTypography(): TypographyVariantsOptions {
  const variants: Record<string, CSSProperties> = {};
  for (const group of typeGroups) {
    for (const style of group.styles) variants[toCamel(style.name)] = toStyle(style, group.family);
  }
  return {
    fontFamily: fontFamilies.sans,
    ...variants,
    // Les variantes MUI usuelles pointent vers les styles DIA.
    h1: variants.displayLg,
    h2: variants.displayMd,
    h3: variants.titleLg,
    h4: variants.titleMd,
    h5: variants.titleSm,
    h6: variants.titleSm,
    body1: variants.body,
    body2: variants.bodySm,
    button: { ...variants.label, textTransform: "none" },
    caption: variants.caption,
    overline: { ...variants.overline, textTransform: "uppercase" },
  };
}
