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

export const DetailSide = styled("aside")(({ theme }) => ({
  gridArea: "side",
  display: "grid",
  gap: theme.spacing(5),
  padding: theme.spacing(5),
  borderRadius: v("radius-xl"),
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  [theme.breakpoints.up("lg")]: { position: "sticky", top: theme.spacing(24) },
}));
