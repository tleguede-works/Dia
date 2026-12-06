import {
  blurEntries,
  durationEntries,
  easingEntries,
  fontFaces,
  fontFamilies,
  radiusEntries,
  resolveColors,
  shadowEntries,
  spacingEntries,
  zIndexEntries,
  type Scheme,
} from "./tokens";

// Attribut posé par MUI (`colorSchemeSelector: "data-mui-color-scheme"`) sur <html> pour le thème sombre.
export const DARK_SELECTOR = '[data-mui-color-scheme="dark"]';
const FONT_URL_PREFIX = "/fonts/";

const declarations = (pairs: ReadonlyArray<readonly [string, string]>) =>
  pairs.map(([name, value]) => `--${name}:${value};`).join("");

function schemeDeclarations(scheme: Scheme): string {
  const colors = Object.entries(resolveColors(scheme));
  const shadows = shadowEntries.map((entry) => [entry.name, entry.value[scheme]] as const);
  return declarations([...colors, ...shadows]);
}

function sharedDeclarations(): string {
  const plain = [
    ...spacingEntries,
    ...radiusEntries,
    ...durationEntries,
    ...easingEntries,
    ...blurEntries,
    ...zIndexEntries,
  ].map((entry) => [entry.name, entry.value] as const);
  return declarations([
    ...plain,
    ["font-display", fontFamilies.display],
    ["font-sans", fontFamilies.sans],
  ]);
}

/** Les variables CSS du design DIA, thème clair sur `:root`, thème sombre sur l'attribut de MUI. */
export function buildTokenCss(): string {
  return [
    `:root{${sharedDeclarations()}${schemeDeclarations("light")}}`,
    `${DARK_SELECTOR}{${schemeDeclarations("dark")}}`,
  ].join("\n");
}

/** Les @font-face, servis depuis `public/fonts/` avec `font-display: swap` (design-system.md §Type). */
export function buildFontFaceCss(): string {
  return fontFaces
    .map(
      (face) =>
        `@font-face{font-family:"${face.family}";src:url(${FONT_URL_PREFIX}${face.file.replace(/^fonts\//, "")}) format("woff2");` +
        `font-weight:${face.weight};font-style:${face.style};font-display:swap;unicode-range:${face.unicodeRange};}`,
    )
    .join("\n");
}
