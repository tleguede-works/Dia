"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";
import { theme } from "./theme";

export type DiaThemeProviderProps = { children: ReactNode };

/** Thème DIA (clair « Harmattan », sombre « Nuit ») : le thème n'est pas sérialisable, il vit côté client. */
export function DiaThemeProvider({ children }: DiaThemeProviderProps) {
  return (
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline enableColorScheme />
      {children}
    </ThemeProvider>
  );
}
