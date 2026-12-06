"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type SkeletonProps = { w?: number | string; h?: number | string; r?: number | string };

const Root = styled("span")({
  display: "block",
  position: "relative",
  overflow: "hidden",
  background: v("surface-200"),
  borderRadius: v("radius-sm"),
  // Le balayage s'arrête sous prefers-reduced-motion (règle globale du thème).
  "&::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: `linear-gradient(90deg, transparent, ${v("surface-raised")}, transparent)`,
    opacity: 0.7,
    transform: "translateX(-100%)",
    animation: `dia-sweep 1.4s ${v("ease-out")} infinite`,
  },
  "@keyframes dia-sweep": { to: { transform: "translateX(100%)" } },
});

/** Forme grise aux dimensions du contenu attendu : évite le saut de mise en page (design/components/Skeleton). */
export function Skeleton({ w = "100%", h = 16, r }: SkeletonProps) {
  return <Root aria-hidden="true" style={{ width: w, height: h, borderRadius: r }} />;
}
