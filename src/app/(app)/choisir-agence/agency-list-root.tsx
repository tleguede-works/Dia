"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export const AgencyListRoot = styled("main")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  maxWidth: "36rem",
  margin: "0 auto",
  padding: theme.spacing(8, 5),
  color: v("ink"),
  "& h1": { ...theme.typography.displayMd, margin: 0 },
  "& p": { margin: 0, color: v("ink-muted") },
  "& ul": { display: "grid", gap: theme.spacing(3), margin: 0, padding: 0, listStyle: "none" },
  "& a": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(4),
    minHeight: 64,
    padding: theme.spacing(3, 4),
    color: "inherit",
    textDecoration: "none",
    background: v("surface-raised"),
    border: `1px solid ${v("line")}`,
    borderRadius: v("radius-lg"),
  },
  "& span": { display: "grid" },
  "& small": { color: v("ink-muted") },
}));
