"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Motif } from "./Motif";

export type HeroProps = {
  eyebrow?: string;
  title: string;
  text?: string;
  /** Un seul appel à l'action : la recherche ou un bouton. */
  children?: ReactNode;
};

const Root = styled("section")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
  padding: `${theme.spacing(12)} ${theme.spacing(5)}`,
  background: v("surface-100"),
  color: v("ink"),
  // Le motif occupe un aplat à droite, jamais derrière le texte (design/components/Motif).
  "& .art": {
    display: "none",
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: "34%",
    [theme.breakpoints.up("md")]: { display: "block" },
  },
  "& .content": {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(4),
    maxWidth: 720,
  },
  "& .eyebrow": { ...theme.typography.overline, color: v("terre-ink") },
  "& h1": { ...theme.typography.displayXl, margin: 0 },
  "& p": { ...theme.typography.bodyLg, margin: 0, color: v("ink-muted") },
}));

/** Bandeau d'accueil ; le motif est décoratif, à côté du texte et masqué sur mobile. */
export function Hero({ eyebrow, title, text, children }: HeroProps) {
  return (
    <Root>
      <div className="art">
        <Motif />
      </div>
      <div className="content">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </Root>
  );
}
