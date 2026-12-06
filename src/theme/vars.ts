import {
  blurEntries,
  colorEntries,
  durationEntries,
  easingEntries,
  radiusEntries,
  shadowEntries,
  spacingEntries,
  zIndexEntries,
} from "./tokens";

// Les noms de token que le code d'écran peut référencer. Un test compare ces listes à
// `design/tokens.json` : un token ajouté ou retiré sans cette liste fait échouer le test.
export const COLOR_NAMES = [
  "surface-100",
  "surface-200",
  "surface-raised",
  "surface-glass",
  "scrim",
  "ink",
  "ink-muted",
  "ink-subtle",
  "line",
  "line-strong",
  "brand",
  "brand-hover",
  "brand-tint",
  "on-brand",
  "terre",
  "on-terre",
  "terre-ink",
  "ochre",
  "on-ochre",
  "positive",
  "positive-tint",
  "attention",
  "attention-tint",
  "negative",
  "negative-tint",
  "on-negative",
  "focus",
] as const;
export const SPACE_NAMES = [
  "space-1",
  "space-2",
  "space-3",
  "space-4",
  "space-5",
  "space-6",
  "space-8",
  "space-10",
  "space-12",
  "space-16",
] as const;
export const RADIUS_NAMES = [
  "radius-xs",
  "radius-sm",
  "radius-md",
  "radius-lg",
  "radius-xl",
  "radius-pill",
] as const;
export const SHADOW_NAMES = ["shadow-1", "shadow-2", "shadow-3", "shadow-sheet"] as const;
export const DURATION_NAMES = ["duration-fast", "duration-base", "duration-slow"] as const;
export const EASING_NAMES = ["ease-out", "ease-sheet", "ease-spring"] as const;
export const BLUR_NAMES = ["blur-glass"] as const;
export const Z_NAMES = ["z-nav", "z-overlay", "z-toast"] as const;

export type TokenName =
  | (typeof COLOR_NAMES)[number]
  | (typeof SPACE_NAMES)[number]
  | (typeof RADIUS_NAMES)[number]
  | (typeof SHADOW_NAMES)[number]
  | (typeof DURATION_NAMES)[number]
  | (typeof EASING_NAMES)[number]
  | (typeof BLUR_NAMES)[number]
  | (typeof Z_NAMES)[number];

/** `v("ink-muted")` donne `var(--ink-muted)` : la valeur suit le thème et la marque de l'agence. */
export function v(name: TokenName): string {
  return `var(--${name})`;
}

/** Tous les noms de token du fichier de design, pour le test de cohérence. */
export function allTokenNamesFromDesign(): string[] {
  return [
    ...colorEntries,
    ...spacingEntries,
    ...radiusEntries,
    ...shadowEntries,
    ...durationEntries,
    ...easingEntries,
    ...blurEntries,
    ...zIndexEntries,
  ].map((entry) => entry.name);
}
