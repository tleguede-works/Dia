"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  width: "100%",
  maxWidth: "48rem",
  padding: theme.spacing(6),
  borderRadius: v("radius-xl"),
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  color: v("ink"),
  [theme.breakpoints.down("sm")]: { padding: theme.spacing(4) },
}));

export const Nav = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
  justifyContent: "space-between",
  alignItems: "center",
}));

export const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));
