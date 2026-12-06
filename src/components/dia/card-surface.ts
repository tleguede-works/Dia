import type { CSSObject, Theme } from "@mui/material/styles";
import { v } from "@/theme/vars";

/** Surface d'une carte (`radius-lg`, `surface-raised`, `shadow-1`) : commune aux cartes de contenu. */
export const cardSurface = (theme: Theme): CSSObject => ({
  padding: theme.spacing(5),
  borderRadius: v("radius-lg"),
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
});
