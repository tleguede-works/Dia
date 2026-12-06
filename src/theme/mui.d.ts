import "@mui/material/styles";
import type { CSSProperties } from "@mui/material/styles";

// Styles typographiques de `design/tokens.json` exposés comme variantes de <Typography>.
declare module "@mui/material/styles" {
  interface TypographyVariants {
    displayXl: CSSProperties;
    displayLg: CSSProperties;
    displayMd: CSSProperties;
    priceLg: CSSProperties;
    titleLg: CSSProperties;
    titleMd: CSSProperties;
    titleSm: CSSProperties;
    body: CSSProperties;
    bodyLg: CSSProperties;
    bodySm: CSSProperties;
    label: CSSProperties;
  }
  interface TypographyVariantsOptions {
    displayXl?: CSSProperties;
    displayLg?: CSSProperties;
    displayMd?: CSSProperties;
    priceLg?: CSSProperties;
    titleLg?: CSSProperties;
    titleMd?: CSSProperties;
    titleSm?: CSSProperties;
    body?: CSSProperties;
    bodyLg?: CSSProperties;
    bodySm?: CSSProperties;
    label?: CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    displayXl: true;
    displayLg: true;
    displayMd: true;
    priceLg: true;
    titleLg: true;
    titleMd: true;
    titleSm: true;
    body: true;
    bodyLg: true;
    bodySm: true;
    label: true;
  }
}
