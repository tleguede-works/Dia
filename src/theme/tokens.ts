import tokensJson from "@design/tokens.json";

export type Scheme = "light" | "dark";
export const SCHEMES: readonly Scheme[] = ["light", "dark"];

type SchemeValue = Record<Scheme, string>;
type ColorEntry = { name: string; value: SchemeValue };
type PlainEntry = { name: string; value: string };
type ShadowEntry = { name: string; value: SchemeValue };
type TypeStyle = {
  name: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing?: string;
};
type TypeGroup = { name: string; family: "display" | "sans"; styles: TypeStyle[] };
export type FontFace = {
  family: string;
  file: string;
  weight: string;
  style: string;
  unicodeRange: string;
};

// Seul point d'entrée de `design/tokens.json` : le reste de l'application lit le thème (design-system.md §Tokens).
export const colorEntries: readonly ColorEntry[] = tokensJson.color.tokens;
export const shadowEntries: readonly ShadowEntry[] = tokensJson.shadow.tokens;
export const typeGroups: readonly TypeGroup[] = tokensJson.type.groups as TypeGroup[];
export const fontFaces: readonly FontFace[] = tokensJson.type.fonts;
export const fontFamilies = tokensJson.type.families;
export const spacingEntries: readonly PlainEntry[] = tokensJson.spacing.tokens;
export const radiusEntries: readonly PlainEntry[] = tokensJson.radius.tokens;
export const durationEntries: readonly PlainEntry[] = tokensJson.duration.tokens;
export const easingEntries: readonly PlainEntry[] = tokensJson.easing.tokens;
export const blurEntries: readonly PlainEntry[] = tokensJson.blur.tokens;
export const zIndexEntries: readonly PlainEntry[] = tokensJson.zIndex.tokens;

const REFERENCE = /^\{([a-z0-9-]+)\}$/;

/** Les couleurs d'un thème par nom, références `{brand}` résolues. */
export function resolveColors(scheme: Scheme): Record<string, string> {
  const raw = Object.fromEntries(colorEntries.map((entry) => [entry.name, entry.value[scheme]]));
  return Object.fromEntries(
    Object.entries(raw).map(([name, value]) => {
      const reference = REFERENCE.exec(value)?.[1];
      return [name, reference ? raw[reference] : value];
    }),
  );
}

/** Valeur numérique d'un token en `px` (`"4px"` donne 4). */
export function pxValue(token: PlainEntry): number {
  return Number.parseFloat(token.value);
}

export function tokenValue(entries: readonly PlainEntry[], name: string): string {
  const entry = entries.find((candidate) => candidate.name === name);
  if (!entry) throw new Error(`Token inconnu : ${name}`);
  return entry.value;
}
