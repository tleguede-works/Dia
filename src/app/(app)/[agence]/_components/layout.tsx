"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

/** Colonne verticale d'une page : blocs séparés par `space-6` (`space-8` dès 900 px). */
export const Stack = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  minWidth: 0,
  [theme.breakpoints.up("md")]: { gap: theme.spacing(8) },
}));

/** Cartes de chiffres : deux colonnes sur téléphone, quatre sur ordinateur. */
export const StatGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "repeat(4, minmax(0, 1fr))" },
}));

/** Section d'une page : titre de niveau 2 et contenu. */
export const Block = styled("section")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  minWidth: 0,
  "& > h2": { ...theme.typography.titleLg, margin: 0, color: v("ink") },
}));

/** Rangée d'actions qui passe à la ligne plutôt que de déborder à 360 px. */
export const Row = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(3),
}));

/** Filtres d'une liste : pastilles qui défilent à la ligne. */
export const Filters = styled("nav")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(2),
}));

/** Barre d'outils d'une liste : recherche et filtres regroupés dans un même panneau. */
export const Controls = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  padding: theme.spacing(4),
  borderRadius: v("radius-lg"),
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  minWidth: 0,
}));

/** Fiche d'un bien : contenu principal à gauche, actions dans un panneau latéral collant. */
export const DetailGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateAreas: '"side" "main"',
  alignItems: "start",
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 1fr) minmax(17rem, 21rem)",
    gridTemplateAreas: '"main side"',
    columnGap: theme.spacing(8),
  },
}));

export const DetailMain = styled("div")(({ theme }) => ({
  gridArea: "main",
  display: "grid",
  gap: theme.spacing(6),
  minWidth: 0,
}));

// Colonne latérale d'une fiche : des panneaux, collants dès 1200 px pour garder les actions en vue.
export const DetailSide = styled("aside")(({ theme }) => ({
  gridArea: "side",
  display: "grid",
  gap: theme.spacing(6),
  alignContent: "start",
  minWidth: 0,
  [theme.breakpoints.up("lg")]: { position: "sticky", top: theme.spacing(24) },
}));

/** Deux colonnes dès 1200 px : le contenu principal et une colonne de contexte. */
export const Columns = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  alignItems: "start",
  minWidth: 0,
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr)",
    gap: theme.spacing(8),
  },
}));

/** Pile de panneaux dans une colonne. */
export const Column = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  minWidth: 0,
}));

/** Petits compteurs d'une fiche : autant de colonnes que la largeur le permet. */
export const MiniStats = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  gridTemplateColumns: "repeat(auto-fit, minmax(8.5rem, 1fr))",
}));

/** Message laissé par un visiteur : citation sur fond en creux, filet de la marque à gauche. */
export const Quote = styled("blockquote")(({ theme }) => ({
  ...theme.typography.body,
  margin: 0,
  padding: theme.spacing(4, 5),
  borderLeft: `3px solid ${v("brand")}`,
  borderRadius: v("radius-md"),
  background: v("surface-200"),
  color: v("ink"),
  whiteSpace: "pre-line",
  overflowWrap: "anywhere",
}));

/** Formulaire à gauche, rappel du contexte à droite dès 1200 px (en dessous sur mobile). */
export const FormGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  alignItems: "start",
  gridTemplateAreas: '"form" "context"',
  "& > .form": { gridArea: "form", minWidth: 0 },
  "& > .context": { gridArea: "context", minWidth: 0 },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 46rem) minmax(16rem, 22rem)",
    gridTemplateAreas: '"form context"',
    gap: theme.spacing(8),
    "& > .context": { gridArea: "context", position: "sticky", top: theme.spacing(24) },
  },
}));
