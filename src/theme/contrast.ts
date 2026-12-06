// Contraste WCAG 2.x entre deux couleurs `#RRGGBB` (design-system.md §Brand per agency).
export const MIN_TEXT_CONTRAST = 4.5;

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

/** Rapport de contraste de 1 à 21. */
export function contrastRatio(first: string, second: string): number {
  if (!isHexColor(first) || !isHexColor(second)) {
    throw new RangeError("Un contraste se calcule entre deux couleurs #RRGGBB.");
  }
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/** « #22386B » en canaux séparés par des espaces (« 34 56 107 »), format des variables `*Channel` de MUI. */
export function hexChannels(hex: string): string {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).join(" ");
}

function toHex(value: number): string {
  return Math.round(value).toString(16).padStart(2, "0").toUpperCase();
}

/** Mélange `first` vers `second` (`weight` de 0 à 1) en sRGB : 0 donne `first`, 1 donne `second`. */
export function mixHex(first: string, second: string, weight: number): string {
  const channels = [1, 3, 5].map((start) => {
    const from = Number.parseInt(first.slice(start, start + 2), 16);
    const to = Number.parseInt(second.slice(start, start + 2), 16);
    return toHex(from + (to - from) * weight);
  });
  return `#${channels.join("")}`;
}
