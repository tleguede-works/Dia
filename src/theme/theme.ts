import { createTheme, type Shadows } from "@mui/material/styles";
import {
  resolveColors,
  tokenValue,
  pxValue,
  durationEntries,
  easingEntries,
  zIndexEntries,
  radiusEntries,
} from "./tokens";
import { SPACING_UNIT_PX } from "./constants";
import { buildComponents } from "./components";
import { buildTypography } from "./typography";
import type { Scheme } from "./tokens";

function palette(scheme: Scheme) {
  const c = resolveColors(scheme);
  return {
    primary: {
      main: c["brand"],
      dark: c["brand-hover"],
      light: c["brand-tint"],
      contrastText: c["on-brand"],
    },
    secondary: { main: c["terre"], contrastText: c["on-terre"] },
    error: { main: c["negative"], light: c["negative-tint"], contrastText: c["on-negative"] },
    warning: {
      main: c["attention"],
      light: c["attention-tint"],
      contrastText: c["surface-raised"],
    },
    success: { main: c["positive"], light: c["positive-tint"], contrastText: c["surface-raised"] },
    text: { primary: c["ink"], secondary: c["ink-muted"], disabled: c["ink-subtle"] },
    background: { default: c["surface-100"], paper: c["surface-raised"] },
    divider: c["line"],
  };
}

const MS = (name: string) => pxValue({ name, value: tokenValue(durationEntries, name) });
const radius = (name: string) => pxValue({ name, value: tokenValue(radiusEntries, name) });
const zIndex = (name: string) => Number(tokenValue(zIndexEntries, name));

// Les ombres suivent le thème par variable CSS (`--shadow-N`), MUI n'ayant qu'un tableau par thème.
const SHADOW_VARIABLES = [
  "none",
  "var(--shadow-1)",
  "var(--shadow-2)",
  "var(--shadow-3)",
  "var(--shadow-sheet)",
];
const shadows = Array.from({ length: 25 }, (_, index) =>
  index < SHADOW_VARIABLES.length ? SHADOW_VARIABLES[index] : "var(--shadow-3)",
) as Shadows;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "data-mui-color-scheme" },
  spacing: SPACING_UNIT_PX,
  shape: { borderRadius: radius("radius-md") },
  typography: buildTypography(),
  shadows,
  transitions: {
    duration: {
      shortest: MS("duration-fast"),
      shorter: MS("duration-fast"),
      short: MS("duration-base"),
      standard: MS("duration-base"),
      complex: MS("duration-slow"),
      enteringScreen: MS("duration-base"),
      leavingScreen: MS("duration-fast"),
    },
    easing: {
      easeInOut: tokenValue(easingEntries, "ease-out"),
      easeOut: tokenValue(easingEntries, "ease-out"),
      easeIn: tokenValue(easingEntries, "ease-out"),
      sharp: tokenValue(easingEntries, "ease-sheet"),
    },
  },
  zIndex: {
    appBar: zIndex("z-nav"),
    drawer: zIndex("z-overlay"),
    modal: zIndex("z-overlay"),
    snackbar: zIndex("z-toast"),
    tooltip: zIndex("z-toast"),
  },
  colorSchemes: { light: { palette: palette("light") }, dark: { palette: palette("dark") } },
  components: buildComponents(),
});
