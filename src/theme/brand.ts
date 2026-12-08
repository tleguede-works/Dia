import { contrastRatio, hexChannels, isHexColor, MIN_TEXT_CONTRAST, mixHex } from "./contrast";
import { DARK_SELECTOR } from "./css-variables";
import { resolveColors, type Scheme } from "./tokens";

export type BrandRejection = "invalid_color" | "low_contrast";

/** Les quatre jetons que la marque d'une agence remplace (design-system.md §Brand per agency). */
const WHITE = "#FFFFFF";

/** Couleur de marque par défaut, quand aucune agence n'en a choisi (B-53). */
export const DEFAULT_BRAND_COLOR = resolveColors("light").brand;
// Pas d'éclaircissement pour le thème sombre : 5 % de blanc de plus à chaque essai.
const LIGHTEN_STEPS = 20;

export type BrandTokens = { brand: string; onBrand: string };

export type BrandResult =
  | { ok: true; light: BrandTokens; dark: BrandTokens | null }
  | { ok: false; reason: BrandRejection };

// Le texte sur la couleur de marque prend le premier jeton « on-brand » de DIA qui reste lisible.
function pickOnBrand(brand: string): string | null {
  const candidates = [
    resolveColors("light")["on-brand"],
    resolveColors("dark")["on-brand"],
    resolveColors("light").ink,
  ];
  return candidates.find((on) => contrastRatio(on, brand) >= MIN_TEXT_CONTRAST) ?? null;
}

function resolveForScheme(brand: string, scheme: Scheme): BrandTokens | null {
  const colors = resolveColors(scheme);
  const readable = [colors["surface-100"], colors["surface-raised"]].every(
    (surface) => contrastRatio(brand, surface) >= MIN_TEXT_CONTRAST,
  );
  const onBrand = readable ? pickOnBrand(brand) : null;
  return onBrand ? { brand, onBrand } : null;
}

// Une couleur de marque foncée est illisible sur le fond sombre : on la mélange à du blanc, par pas
// de 5 %, jusqu'au premier contraste de 4,5:1. C'est la seule variante dérivée ; elle est vérifiée.
function resolveDark(brand: string): BrandTokens | null {
  for (let step = 0; step <= LIGHTEN_STEPS; step += 1) {
    const tokens = resolveForScheme(mixHex(brand, WHITE, step / LIGHTEN_STEPS), "dark");
    if (tokens) return tokens;
  }
  return null;
}

/**
 * Valide la couleur principale d'une agence. Une couleur illisible dans le thème clair est refusée
 * (B-53), jamais assombrie. Le thème sombre reçoit la couleur éclaircie au minimum nécessaire ;
 * `dark: null` (jamais atteint avec une couleur acceptée) laisserait la marque de DIA.
 */
export function resolveBrand(primaryColor: string): BrandResult {
  if (!isHexColor(primaryColor)) return { ok: false, reason: "invalid_color" };
  const brand = primaryColor.toUpperCase();
  const light = resolveForScheme(brand, "light");
  if (!light) return { ok: false, reason: "low_contrast" };
  return { ok: true, light, dark: resolveDark(brand) };
}

function declarations({ brand, onBrand }: BrandTokens): string {
  // Survol et teinte restent dérivés par le navigateur de la couleur de l'agence.
  const hover = `color-mix(in srgb, ${brand} 82%, var(--ink))`;
  const tint = `color-mix(in srgb, ${brand} 12%, var(--surface-raised))`;
  return [
    `--brand:${brand}`,
    `--brand-hover:${hover}`,
    `--brand-tint:${tint}`,
    `--on-brand:${onBrand}`,
    `--focus:${brand}`,
    // MUI lit ses propres variables : les composants MUI suivent la marque comme ceux de DIA.
    `--mui-palette-primary-main:${brand}`,
    `--mui-palette-primary-dark:${hover}`,
    `--mui-palette-primary-light:${tint}`,
    `--mui-palette-primary-contrastText:${onBrand}`,
    `--mui-palette-primary-mainChannel:${hexChannels(brand)}`,
  ].join(";");
}

/** Le CSS d'une marque, limité à `scope` (une classe fabriquée par `brandScopeClass`). */
export function brandCss(scope: string, result: Extract<BrandResult, { ok: true }>): string {
  const rules = [`.${scope}{${declarations(result.light)}}`];
  if (result.dark) rules.push(`${DARK_SELECTOR} .${scope}{${declarations(result.dark)}}`);
  return rules.join("\n");
}

export function brandScopeClass(primaryColor: string): string {
  return `dia-brand-${primaryColor.slice(1).toLowerCase()}`;
}
