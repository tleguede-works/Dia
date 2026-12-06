"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type SectionProps = { id: string; title: string; children: ReactNode };

const Root = styled("section")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  padding: `${theme.spacing(8)} 0`,
  borderBottom: `1px solid ${v("line")}`,
  "& > h2": { ...theme.typography.titleLg, margin: 0 },
}));

export const Row = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(3),
}));

export const Stack = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  minWidth: 0,
}));

export const Label = styled("p")(({ theme }) => ({
  ...theme.typography.caption,
  margin: 0,
  color: v("ink-muted"),
}));

/** Un groupe de la page de test : un titre et les états d'un ou plusieurs composants. */
export function Section({ id, title, children }: SectionProps) {
  return (
    <Root id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </Root>
  );
}

export const Page = styled("main")(({ theme }) => ({
  maxWidth: 1200,
  margin: "0 auto",
  padding: `${theme.spacing(6)} ${theme.spacing(5)}`,
}));
