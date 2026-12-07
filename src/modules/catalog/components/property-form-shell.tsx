"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  maxWidth: "48rem",
  color: v("ink"),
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
