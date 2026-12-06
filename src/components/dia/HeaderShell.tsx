"use client";

import { styled } from "@mui/material/styles";

/** Cadre commun de PageHeader et DetailHeader : une colonne, puis une ligne titre / actions. */
export const HeaderRoot = styled("header")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(3),
  paddingBottom: theme.spacing(4),
}));

// Les actions passent sous le titre sur mobile (retour à la ligne).
export const HeaderRow = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: theme.spacing(4),
}));
