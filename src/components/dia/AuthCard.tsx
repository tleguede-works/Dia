"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Motif } from "./Motif";

export type AuthCardProps = {
  title: string;
  subtitle?: string;
  /** Les champs et le seul bouton principal. */
  children: ReactNode;
  /** Liens secondaires (« Mot de passe oublié »). */
  footer?: ReactNode;
  brand?: string;
  /** Phrase du panneau décoratif. */
  aside?: string;
};

const PANEL_QUERY = "@media (max-width: 719.95px)";

const Root = styled("div")(({ theme }) => ({
  display: "grid",
  minHeight: "100dvh",
  gridTemplateColumns: "1fr",
  background: v("surface-100"),
  "@media (min-width: 720px)": { gridTemplateColumns: "1fr 1fr" },
  "& .panel": {
    position: "relative",
    display: "flex",
    alignItems: "flex-end",
    padding: theme.spacing(8),
    overflow: "hidden",
    color: v("on-brand"),
    [PANEL_QUERY]: { minHeight: 96, padding: theme.spacing(4) },
  },
  "& .panel .art": { position: "absolute", inset: 0 },
  "& .panel p": {
    ...theme.typography.displayMd,
    position: "relative",
    margin: 0,
    padding: theme.spacing(4),
    borderRadius: v("radius-lg"),
    background: v("brand"),
    [PANEL_QUERY]: { display: "none" },
  },
  "& .form": {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: theme.spacing(6),
    width: "min(420px, 100%)",
    margin: "0 auto",
    padding: theme.spacing(6),
  },
  "& .brand": { ...theme.typography.titleMd, color: v("brand") },
  "& h1": { ...theme.typography.displayMd, margin: 0 },
  "& .subtitle": {
    ...theme.typography.body,
    margin: `${theme.spacing(2)} 0 0`,
    color: v("ink-muted"),
  },
  "& .links a": { display: "inline-flex", alignItems: "center", minHeight: 44 },
  "& .links": {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
    ...theme.typography.bodySm,
  },
}));

/** Cadre des pages d'accès ; le panneau est décoratif (aria-hidden) et se réduit à une bande sous 720 px. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
  brand = "DIA",
  aside = fr.auth.aside,
}: AuthCardProps) {
  return (
    <Root>
      <div className="panel" aria-hidden="true">
        <div className="art">
          <Motif />
        </div>
        <p>{aside}</p>
      </div>
      <main className="form">
        <span className="brand">{brand}</span>
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="subtitle">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="links">{footer}</div>}
      </main>
    </Root>
  );
}
