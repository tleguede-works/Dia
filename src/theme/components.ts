import type { Components, Theme } from "@mui/material/styles";
import { buildFontFaceCss, buildTokenCss } from "./css-variables";
import {
  FOCUS_RING_OFFSET_PX,
  FOCUS_RING_WIDTH_PX,
  PRESS_SCALE,
  TOUCH_TARGET_PX,
} from "./constants";
import { v } from "./vars";

// Styles globaux : variables de design, polices, anneau de focus visible sur toute surface et
// arrêt des mouvements sous `prefers-reduced-motion` (accessibility.md §When Writing).
function globalCss(): string {
  return [
    buildTokenCss(),
    buildFontFaceCss(),
    `html{-webkit-text-size-adjust:100%;}`,
    `body{background:${v("surface-100")};color:${v("ink")};}`,
    // Un lien sans style propre prend la couleur de marque, jamais le bleu du navigateur.
    `a{color:${v("brand")};text-underline-offset:0.2em;}`,
    `:focus-visible{outline:${FOCUS_RING_WIDTH_PX}px solid ${v("focus")};outline-offset:${FOCUS_RING_OFFSET_PX}px;}`,
    `@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms !important;` +
      `animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}`,
  ].join("\n");
}

export function buildComponents(): Components<Omit<Theme, "components" | "palette">> {
  return {
    MuiCssBaseline: { styleOverrides: globalCss() },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: TOUCH_TARGET_PX,
          borderRadius: v("radius-pill"),
          paddingInline: v("space-5"),
          transition: `transform ${v("duration-fast")} ${v("ease-out")}, background-color ${v("duration-fast")} ${v("ease-out")}`,
          "&:active": { transform: `scale(${PRESS_SCALE})` },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: TOUCH_TARGET_PX, minHeight: TOUCH_TARGET_PX } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: TOUCH_TARGET_PX,
          borderRadius: v("radius-md"),
          background: v("surface-raised"),
        },
        notchedOutline: { borderColor: v("line-strong") },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: v("radius-pill") } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: v("radius-xl") } } },
    MuiDrawer: { styleOverrides: { paper: { borderRadius: 0 } } },
  };
}
