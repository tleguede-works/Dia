"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { VISUALLY_HIDDEN } from "./visually-hidden";

export const THUMB_WIDTH_PX = 72;
export const THUMB_HEIGHT_PX = 56;
// 640 px : seuil du design entre tableau et cartes (AGENTS.md, Mobile).
const CARD_QUERY = "@media (max-width: 639.95px)";

export const DataTableRoot = styled("table")(({ theme }) => ({
  width: "100%",
  // Tableau posé sur un panneau : filet, rayon et fond `surface-raised`, comme les autres blocs.
  borderCollapse: "separate",
  borderSpacing: 0,
  overflow: "hidden",
  borderRadius: v("radius-lg"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  ...theme.typography.body,
  "& caption, & .sr": VISUALLY_HIDDEN,
  "& th": {
    ...theme.typography.caption,
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    textAlign: "left",
    color: v("ink-muted"),
    background: v("surface-200"),
    borderBottom: `1px solid ${v("line")}`,
  },
  "& td": {
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    borderBottom: `1px solid ${v("line")}`,
    verticalAlign: "middle",
  },
  "& tbody tr:last-of-type td": { borderBottom: 0 },
  "& tbody tr:hover": { background: v("surface-200") },
  "& [data-align='right']": { textAlign: "right" },
  "& [data-num='true']": { fontVariantNumeric: "tabular-nums" },
  "& .thumb": {
    display: "block",
    width: THUMB_WIDTH_PX,
    height: THUMB_HEIGHT_PX,
    borderRadius: v("radius-md"),
    overflow: "hidden",
    background: v("surface-200"),
  },
  "& .thumb img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& a.cell-link": {
    display: "inline-flex",
    maxWidth: "100%",
    alignItems: "center",
    minHeight: 44,
    color: v("ink"),
    textDecoration: "none",
    fontWeight: 600,
  },
  "& a.cell-link:hover": { color: v("brand") },
  // Cartes : chaque ligne devient un bloc, chaque cellule garde son libellé (data-label).
  [`&[data-mode='cards'], &[data-mode='auto']`]: {},
  [`&[data-mode='cards']`]: cardStyles(theme),
  [`&[data-mode='auto']`]: { [CARD_QUERY]: cardStyles(theme) },
}));

function cardStyles(theme: { spacing: (n: number) => string }) {
  return {
    // En cartes, chaque ligne porte son propre panneau : le tableau redevient transparent.
    border: 0,
    borderRadius: 0,
    background: "none",
    overflow: "visible",
    "& thead": VISUALLY_HIDDEN,
    "& tbody, & tr, & td": { display: "block" },
    "& tr": {
      marginBottom: theme.spacing(3),
      padding: theme.spacing(4),
      borderRadius: v("radius-lg"),
      background: v("surface-raised"),
      border: `1px solid ${v("line")}`,
    },
    "& td": {
      display: "flex",
      justifyContent: "space-between",
      gap: theme.spacing(4),
      padding: `${theme.spacing(1.5)} 0`,
      border: 0,
    },
    "& td::before": { content: "attr(data-label)", color: v("ink-muted") },
    "& td.photo-cell::before, & td.title-cell::before, & td[data-media]::before": {
      content: "none",
    },
    "& td[data-media]": { justifyContent: "flex-start" },
    "& td.title-cell": { paddingBottom: theme.spacing(2) },
    "& td.photo-cell": { justifyContent: "flex-start" },
    "& td[data-align='right']": { textAlign: "left" },
  };
}
