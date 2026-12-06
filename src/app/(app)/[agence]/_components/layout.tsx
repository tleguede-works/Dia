"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

/** Colonne verticale d'une page : blocs séparés par `space-6` (design-system.md §Space). */
export const Stack = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  minWidth: 0,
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

/** Cartes de biens : une colonne sur téléphone, deux dès 600 px, trois dès 900 px. */
export const CardGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  gridTemplateColumns: "minmax(0, 1fr)",
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  [theme.breakpoints.up("lg")]: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
}));
