import { useId, type SVGProps } from "react";

export type MotifVariant = "discs" | "quarters";

export type MotifProps = Omit<SVGProps<SVGSVGElement>, "variant"> & {
  variant?: MotifVariant;
  /** 3 ou 4 tokens couleur ; le 4ᵉ découpe le fond. */
  palette?: readonly string[];
};

// Trame de 80 px (design/components/Motif) ; le motif ne porte aucune information : aria-hidden.
const TILE = 80;
export const DEFAULT_MOTIF_PALETTE = [
  "var(--brand)",
  "var(--terre)",
  "var(--ochre)",
  "var(--surface-100)",
] as const;

export function Motif({ variant = "discs", palette = DEFAULT_MOTIF_PALETTE, ...rest }: MotifProps) {
  const [a, b, c, bg = a] = palette;
  // Un identifiant par instance : deux motifs de palettes différentes ne doivent pas partager leur trame.
  const id = `dia-motif-${useId().replace(/:/g, "")}`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: "block" }}
      {...rest}
    >
      <defs>
        <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <rect width={TILE} height={TILE} fill={bg} />
          {variant === "discs" ? (
            <>
              <circle cx="40" cy="40" r="34" fill={a} />
              <circle cx="40" cy="40" r="24" fill={b} />
              <circle cx="40" cy="40" r="12" fill={c} />
            </>
          ) : (
            <>
              <path d="M0 0h40a40 40 0 0 1-40 40Z" fill={a} />
              <path d="M80 80H40a40 40 0 0 1 40-40Z" fill={b} />
              <path d="M80 0v40a40 40 0 0 1-40-40Z" fill={c} />
              <path d="M0 80V40a40 40 0 0 1 40 40Z" fill={c} />
            </>
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
