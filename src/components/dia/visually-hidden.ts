import type { CSSObject } from "@mui/material/styles";

/** Texte lu par les lecteurs d'écran mais invisible (libellé d'une colonne d'image, « non disponible »). */
export const VISUALLY_HIDDEN: CSSObject = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};
