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

const HeroMaxWidthPx = 1200;

const Root = styled("section")(({ theme }) => ({
  position: "relative",
  overflow: "hidden",
  padding: `${theme.spacing(10)} ${theme.spacing(5)}`,
  background: v("surface-100"),
  color: v("ink"),
  [theme.breakpoints.up("sm")]: { padding: `${theme.spacing(16)} ${theme.spacing(6)}` },
  "& .inner": {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(10),
    width: "100%",
    maxWidth: HeroMaxWidthPx,
    margin: "0 auto",
  },
  "& .content": {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(4),
    maxWidth: 720,
    flex: "1 1 auto",
    minWidth: 0,
  },
  // Le motif occupe un panneau à côté du texte, jamais derrière (design/components/Motif).
  "& .art": {
    display: "none",
    position: "relative",
    flex: "0 0 34%",
    alignSelf: "stretch",
    minHeight: 320,
    overflow: "hidden",
    borderRadius: v("radius-xl"),
    [theme.breakpoints.up("md")]: { display: "block" },
  },
  "& .eyebrow": { ...theme.typography.overline, color: v("terre-ink") },
  "& h1": {
    ...theme.typography.displayLg,
    margin: 0,
    [theme.breakpoints.up("md")]: { ...theme.typography.displayXl },
  },
  "& p": { ...theme.typography.bodyLg, margin: 0, color: v("ink-muted") },
}));

/** Bandeau d'accueil ; le motif est décoratif, à côté du texte et masqué sur mobile. */
export function Hero({ eyebrow, title, text, children }: HeroProps) {
  return (
    <Root>
      <div className="inner">
        <div className="content">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {text && <p>{text}</p>}
          {children}
        </div>
        <div className="art" aria-hidden="true">
          <Motif />
        </div>
      </div>
    </Root>
  );
}
