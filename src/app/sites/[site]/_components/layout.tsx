"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

const CONTENT_MAX_PX = 1200; // design-system.md §Space : largeur de contenu maximale

/** Colonne de contenu : gouttière mobile `space-5`, tablette et plus `space-6`, 1200 px au plus. */
export const Page = styled("div")(({ theme }) => ({
  width: "100%",
  maxWidth: CONTENT_MAX_PX,
  margin: "0 auto",
  padding: `${theme.spacing(6)} ${theme.spacing(5)}`,
  [theme.breakpoints.up("sm")]: { paddingInline: theme.spacing(6) },
  color: v("ink"),
  display: "grid",
  alignContent: "start",
  gap: theme.spacing(5),
  "& p": { margin: 0 },
  "& h1": { ...theme.typography.displayLg, margin: 0 },
}));

/** Page de liste : titre, outils, résultats espacés de `space-5`. */
export const PageStack = Page;

const SectionRoot = styled("section")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
  marginBottom: theme.spacing(10),
  "& > h2": { ...theme.typography.displayMd, margin: 0 },
}));

export type SectionProps = { title: string; children: ReactNode; id?: string };

export function Section({ title, children, id }: SectionProps) {
  return (
    <SectionRoot aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </SectionRoot>
  );
}

/** Une colonne à 360 px, deux dès 720 px, trois dès 1024 px : les cartes ne défilent jamais en travers. */
export const CardGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  gridTemplateColumns: "minmax(0, 1fr)",
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
}));

/** Prix de la fiche : famille `display`, chiffres tabulaires (design-system.md §Type). */
export const PriceText = styled("p")(({ theme }) => ({ ...theme.typography.priceLg, margin: 0 }));

/** Rangée d'actions : elle passe à la ligne plutôt que de déborder à 360 px. */
export const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

/** Note discrète d'un formulaire (champs obligatoires, précision). */
export const FormNote = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  color: v("ink-muted"),
}));

/** Sortie de secours d'un formulaire ou d'une confirmation : contacter l'agence directement. */
export const HelpBlock = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  paddingTop: theme.spacing(5),
  borderTop: `1px solid ${v("line")}`,
  "& > p": { ...theme.typography.bodySm, color: v("ink-muted") },
}));

/** Photos pleine largeur, l'une sous l'autre : le rapport de chaque image est gardé (P-04). */
export const PhotoColumn = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  "& img": { width: "100%", height: "auto", borderRadius: theme.shape.borderRadius },
}));
